import "dotenv/config";
import http from "node:http";
import express from "express";
import type { Request, Response } from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = "gemini-4-hydrogen";

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw Object.assign(
      new Error(
        "Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets."
      ),
      { statusCode: 503 }
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function cleanText(val: unknown, maxLen = 600): string {
  if (typeof val !== "string") return "";
  return val.trim().slice(0, maxLen);
}

function cleanNumber(val: unknown, fallback = 0): number {
  const n = typeof val === "number" ? val : Number(val);
  return Number.isFinite(n) ? n : fallback;
}

interface BusinessPayload {
  name: string;
  category: string;
  location: string;
  description: string;
  contact: string;
  targetAudience: string;
}

interface ProductPayload {
  name: string;
  price: number;
  currency: string;
  category: string;
  description: string;
}

function parseBusiness(raw: unknown): BusinessPayload {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return {
    name: cleanText(obj.name, 140),
    category: cleanText(obj.category, 100),
    location: cleanText(obj.location, 140),
    description: cleanText(obj.description, 800),
    contact: cleanText(obj.contact, 200),
    targetAudience: cleanText(obj.targetAudience, 500),
  };
}

function parseProduct(raw: unknown): ProductPayload {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return {
    name: cleanText(obj.name, 140),
    price: Math.max(0, cleanNumber(obj.price, 0)),
    currency: cleanText(obj.currency, 8) || "$",
    category: cleanText(obj.category, 100),
    description: cleanText(obj.description, 800),
  };
}

function validateContext(business: BusinessPayload, product: ProductPayload): string | null {
  if (!business.name || !business.category) {
    return "Please complete your Business Profile (Business Name and Category are required).";
  }
  if (!product.name || !product.description) {
    return "Please add at least one Product (Product Name and Description are required).";
  }
  return null;
}

async function callGeminiWithRetry<T>(
  fn: (model: string) => Promise<T>
): Promise<T> {
  // Single request per user action — never send repeated Gemini requests automatically.
  return await fn(MODEL_NAME);
}

function parseJsonResponse<T>(
  rawText: string | undefined,
  validate: (data: Record<string, unknown>) => T
): T {
  const trimmed = (rawText ?? "").trim();
  if (!trimmed) {
    throw Object.assign(
      new Error("AI returned an empty response. Please try again."),
      { statusCode: 502 }
    );
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    throw Object.assign(
      new Error("AI returned an unexpected format. Please try again."),
      { statusCode: 502 }
    );
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw Object.assign(
      new Error("AI returned an incomplete response. Please try again."),
      { statusCode: 502 }
    );
  }
  return validate(parsed as Record<string, unknown>);
}

function extractReadableMessage(rawMessage: string): string {
  try {
    const parsed = JSON.parse(rawMessage) as { error?: { message?: string }; message?: string };
    if (parsed?.error?.message) return parsed.error.message;
    if (parsed?.message) return parsed.message;
  } catch {
    // rawMessage is plain text
  }
  return rawMessage;
}

function handleApiError(res: Response, err: unknown): void {
  const statusErr = err as { statusCode?: number; status?: number; message?: string };
  const rawMessage = err instanceof Error ? err.message : "Failed to process AI request.";
  const readable = extractReadableMessage(rawMessage);
  let status = statusErr.statusCode || statusErr.status || 500;

  let friendlyMessage = readable;
  if (rawMessage.includes("API_KEY_INVALID") || rawMessage.includes("PERMISSION_DENIED")) {
    status = 401;
    friendlyMessage =
      "Invalid or unauthorized Gemini API key. Please verify GEMINI_API_KEY in Settings > Secrets.";
  } else if (rawMessage.includes("RESOURCE_EXHAUSTED") || rawMessage.includes("429")) {
    status = 429;
    const secMatch =
      rawMessage.match(/retry in\s+([\d.]+)s/i) ||
      rawMessage.match(/"retryDelay":"(\d+)s"/i);
    const secs = secMatch ? Math.ceil(Number(secMatch[1])) : 0;
    const waitHint =
      secs > 120
        ? "later once your daily free-tier quota resets"
        : secs > 0
        ? `in about ${secs} seconds`
        : "in a moment";
    friendlyMessage = `AI request quota reached on the free tier. Try again ${waitHint}, switch to Demo Mode, or select a billing-enabled API key in Settings > Secrets.`;
  } else if (rawMessage.includes("503") || rawMessage.includes("UNAVAILABLE")) {
    status = 503;
    friendlyMessage =
      "The AI model is temporarily experiencing high demand. Please wait a few seconds and try again.";
  } else if (rawMessage.includes("NOT_FOUND")) {
    status = 404;
    friendlyMessage = "Configured Gemini model was not found. Please check model availability.";
  }

  const normalizedStatus = status >= 400 && status < 600 ? status : 500;
  console.warn("[MarketMate API]", normalizedStatus, friendlyMessage);
  res.status(normalizedStatus).json({ error: friendlyMessage });
}

function buildContextPrompt(business: BusinessPayload, product: ProductPayload): string {
  return [
    `Business Name: ${business.name}`,
    `Business Category: ${business.category}`,
    `Location: ${business.location || "Local community"}`,
    `Business Description: ${business.description || "Independent small business"}`,
    `Contact Details: ${business.contact || "Not specified"}`,
    `Target Audience: ${business.targetAudience || "Local consumers"}`,
    `Featured Product: ${product.name}`,
    `Product Category: ${product.category || business.category}`,
    `Product Price: ${product.currency}${product.price.toFixed(2)}`,
    `Product Description: ${product.description}`,
  ].join("\n");
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ ok: true, service: "marketmate-ai" });
  });

  // 1. AI Content Generator
  app.post("/api/ai/content", async (req: Request, res: Response) => {
    try {
      const body = (req.body && typeof req.body === "object" ? req.body : {}) as Record<
        string,
        unknown
      >;
      const business = parseBusiness(body.business);
      const product = parseProduct(body.product);
      const tone = cleanText(body.tone, 60) || "Warm & Approachable";
      const extraNote = cleanText(body.extraNote, 300);

      const validationError = validateContext(business, product);
      if (validationError) {
        res.status(400).json({ error: validationError });
        return;
      }

      const ai = getGeminiClient();
      const prompt = `Create high-converting digital marketing copy for this small business and product.
Tone of voice: ${tone}
${extraNote ? `Special emphasis or seasonal note: ${extraNote}` : ""}

${buildContextPrompt(business, product)}

Generate:
- 3 distinct Instagram captions (varying angles: storytelling, value/benefit, urgent local call-to-action)
- 2 engaging Facebook promotional posts suitable for local neighborhood groups and business pages
- 5 memorable marketing slogans
- 15 relevant hashtags (mix of local, niche, and product hashtags, each starting with #)
- 2 paid/boosted product advertisement variations (one for Meta/Instagram, one for Google Local Search).`;

      const response = await callGeminiWithRetry((model) =>
        ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            systemInstruction:
              "You are MarketMate AI, a senior small-business digital marketing strategist. Write practical, authentic, ready-to-publish copy tailored to local shops, cafes, restaurants, and independent makers. Avoid generic buzzwords.",
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                instagramCaptions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      angle: { type: Type.STRING },
                      caption: { type: Type.STRING },
                      callToAction: { type: Type.STRING },
                    },
                    required: ["angle", "caption", "callToAction"],
                  },
                },
                facebookPosts: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      headline: { type: Type.STRING },
                      body: { type: Type.STRING },
                      callToAction: { type: Type.STRING },
                    },
                    required: ["headline", "body", "callToAction"],
                  },
                },
                marketingSlogans: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                hashtags: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                productAds: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      platform: { type: Type.STRING },
                      headline: { type: Type.STRING },
                      primaryText: { type: Type.STRING },
                      description: { type: Type.STRING },
                    },
                    required: ["platform", "headline", "primaryText", "description"],
                  },
                },
              },
              required: [
                "instagramCaptions",
                "facebookPosts",
                "marketingSlogans",
                "hashtags",
                "productAds",
              ],
            },
          },
        })
      );

      const parsed = parseJsonResponse(response.text, (data) => ({
        instagramCaptions: Array.isArray(data.instagramCaptions) ? data.instagramCaptions : [],
        facebookPosts: Array.isArray(data.facebookPosts) ? data.facebookPosts : [],
        marketingSlogans: Array.isArray(data.marketingSlogans) ? data.marketingSlogans : [],
        hashtags: Array.isArray(data.hashtags) ? data.hashtags : [],
        productAds: Array.isArray(data.productAds) ? data.productAds : [],
      }));
      res.json(parsed);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 2. Campaign Planner
  app.post("/api/ai/campaigns", async (req: Request, res: Response) => {
    try {
      const body = (req.body && typeof req.body === "object" ? req.body : {}) as Record<
        string,
        unknown
      >;
      const business = parseBusiness(body.business);
      const product = parseProduct(body.product);
      const goal = cleanText(body.goal, 120) || "Increase local foot traffic & online orders";
      const budgetLevel = cleanText(body.budgetLevel, 60) || "Bootstrap ($50 - $150)";

      const validationError = validateContext(business, product);
      if (validationError) {
        res.status(400).json({ error: validationError });
        return;
      }

      const ai = getGeminiClient();
      const prompt = `Design 3 actionable marketing campaigns for this small business.
Primary Goal: ${goal}
Budget Tier: ${budgetLevel}

${buildContextPrompt(business, product)}

Each campaign should target a practical channel mix (e.g., Instagram Reels & Local Geo-ads, Google Business Profile & Search, WhatsApp/Email Community VIP, Facebook Local Groups) and provide realistic step-by-step weekly execution milestones.`;

      const response = await callGeminiWithRetry((model) =>
        ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            systemInstruction:
              "You are a pragmatic local-business growth marketer. Design realistic, low-waste campaigns that an owner can execute themselves.",
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                campaigns: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      objective: { type: Type.STRING },
                      platform: { type: Type.STRING },
                      duration: { type: Type.STRING },
                      budgetGuidance: { type: Type.STRING },
                      suggestedStrategy: { type: Type.STRING },
                      weeklyMilestones: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      expectedOutcome: { type: Type.STRING },
                    },
                    required: [
                      "name",
                      "objective",
                      "platform",
                      "duration",
                      "budgetGuidance",
                      "suggestedStrategy",
                      "weeklyMilestones",
                      "expectedOutcome",
                    ],
                  },
                },
              },
              required: ["campaigns"],
            },
          },
        })
      );

      const parsed = parseJsonResponse(response.text, (data) => ({
        campaigns: Array.isArray(data.campaigns) ? data.campaigns : [],
      }));
      res.json(parsed);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 3. Customer Segmentation
  app.post("/api/ai/segments", async (req: Request, res: Response) => {
    try {
      const body = (req.body && typeof req.body === "object" ? req.body : {}) as Record<
        string,
        unknown
      >;
      const business = parseBusiness(body.business);
      const product = parseProduct(body.product);

      const validationError = validateContext(business, product);
      if (validationError) {
        res.status(400).json({ error: validationError });
        return;
      }

      const ai = getGeminiClient();
      const prompt = `Identify 4 distinct estimated customer segments for this business and product.

${buildContextPrompt(business, product)}

For each segment provide realistic age range, estimated audience share percentage (all 4 summing roughly to 100%), specific local/neighborhood or geographic contexts relevant to "${business.location || "local area"}", key interests, buying motivation, best marketing channel, and a tailored messaging angle. Clearly frame these as estimated market segments.`;

      const response = await callGeminiWithRetry((model) =>
        ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            systemInstruction:
              "You are a consumer insights analyst for local businesses. Provide grounded, practical audience segmentation without fabricating real customer PII.",
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                disclaimer: { type: Type.STRING },
                segments: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      segmentName: { type: Type.STRING },
                      ageGroup: { type: Type.STRING },
                      estimatedSharePercent: { type: Type.INTEGER },
                      locations: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      interests: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      buyingMotivation: { type: Type.STRING },
                      bestChannel: { type: Type.STRING },
                      messagingAngle: { type: Type.STRING },
                    },
                    required: [
                      "segmentName",
                      "ageGroup",
                      "estimatedSharePercent",
                      "locations",
                      "interests",
                      "buyingMotivation",
                      "bestChannel",
                      "messagingAngle",
                    ],
                  },
                },
              },
              required: ["disclaimer", "segments"],
            },
          },
        })
      );

      const parsed = parseJsonResponse(response.text, (data) => ({
        disclaimer:
          typeof data.disclaimer === "string" && data.disclaimer.trim()
            ? data.disclaimer
            : "Estimated market segments based on your business profile and product details.",
        segments: Array.isArray(data.segments) ? data.segments : [],
      }));
      res.json(parsed);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 4. Offer Recommendation
  app.post("/api/ai/offers", async (req: Request, res: Response) => {
    try {
      const body = (req.body && typeof req.body === "object" ? req.body : {}) as Record<
        string,
        unknown
      >;
      const business = parseBusiness(body.business);
      const product = parseProduct(body.product);
      const objective = cleanText(body.objective, 120) || "Increase average order value & repeat visits";

      const validationError = validateContext(business, product);
      if (validationError) {
        res.status(400).json({ error: validationError });
        return;
      }

      const ai = getGeminiClient();
      const prompt = `Recommend 4 profit-smart promotional offers, discounts, and bundle deals based on this product's price (${product.currency}${product.price.toFixed(2)}) and business type.
Offer Objective: ${objective}

${buildContextPrompt(business, product)}

Calculate concrete promotional prices (using ${product.currency}) that protect small business margins while feeling compelling to customers.`;

      const response = await callGeminiWithRetry((model) =>
        ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            systemInstruction:
              "You are a retail pricing & promotions advisor for small businesses. Always protect profit margins and suggest smart bundles, add-ons, or time-boxed perks rather than reckless deep discounting.",
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                offers: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      offerTitle: { type: Type.STRING },
                      offerType: { type: Type.STRING },
                      promoPriceDisplay: { type: Type.STRING },
                      discountSummary: { type: Type.STRING },
                      marginProtectionNote: { type: Type.STRING },
                      howToPromote: { type: Type.STRING },
                      urgencyHook: { type: Type.STRING },
                    },
                    required: [
                      "offerTitle",
                      "offerType",
                      "promoPriceDisplay",
                      "discountSummary",
                      "marginProtectionNote",
                      "howToPromote",
                      "urgencyHook",
                    ],
                  },
                },
              },
              required: ["offers"],
            },
          },
        })
      );

      const parsed = parseJsonResponse(response.text, (data) => ({
        offers: Array.isArray(data.offers) ? data.offers : [],
      }));
      res.json(parsed);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 5. AI Improvement Suggestions (analyzes analytics metrics + context)
  app.post("/api/ai/insights", async (req: Request, res: Response) => {
    try {
      const body = (req.body && typeof req.body === "object" ? req.body : {}) as Record<
        string,
        unknown
      >;
      const business = parseBusiness(body.business);
      const product = parseProduct(body.product);
      const metrics = body.metrics;

      if (!business.name) {
        res.status(400).json({ error: "Please save your Business Profile before running an analysis." });
        return;
      }

      const ai = getGeminiClient();
      const prompt = `Analyze these simulated campaign performance metrics for the business below and provide concrete, data-driven improvement recommendations for future campaigns.

${buildContextPrompt(business, product)}

Campaign Analytics Snapshot (Simulated Demo Data):
${JSON.stringify(metrics, null, 2)}

Provide:
- An executive summary referencing the actual numbers above
- What is currently working best
- The biggest conversion or engagement bottleneck
- 4 prioritized actionable recommendations with concrete expected impact
- A 4-item next-week execution checklist.`;

      const response = await callGeminiWithRetry((model) =>
        ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            systemInstruction:
              "You are a digital marketing performance analyst. Ground every insight directly in the supplied campaign numbers and business category.",
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                executiveSummary: { type: Type.STRING },
                topWorkingArea: { type: Type.STRING },
                biggestOpportunity: { type: Type.STRING },
                recommendations: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      area: { type: Type.STRING },
                      priority: { type: Type.STRING },
                      observation: { type: Type.STRING },
                      actionStep: { type: Type.STRING },
                      expectedImpact: { type: Type.STRING },
                    },
                    required: [
                      "area",
                      "priority",
                      "observation",
                      "actionStep",
                      "expectedImpact",
                    ],
                  },
                },
                nextWeekChecklist: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: [
                "executiveSummary",
                "topWorkingArea",
                "biggestOpportunity",
                "recommendations",
                "nextWeekChecklist",
              ],
            },
          },
        })
      );

      const parsed = parseJsonResponse(response.text, (data) => ({
        executiveSummary: typeof data.executiveSummary === "string" ? data.executiveSummary : "",
        topWorkingArea: typeof data.topWorkingArea === "string" ? data.topWorkingArea : "",
        biggestOpportunity: typeof data.biggestOpportunity === "string" ? data.biggestOpportunity : "",
        recommendations: Array.isArray(data.recommendations) ? data.recommendations : [],
        nextWeekChecklist: Array.isArray(data.nextWeekChecklist) ? data.nextWeekChecklist : [],
      }));
      res.json(parsed);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== "production") {
    if (process.env.DISABLE_HMR === "true") {
      app.get("/@vite/client", (_req: Request, res: Response) => {
        res.type("application/javascript").send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement("style");
    style.setAttribute("type", "text/css");
    style.setAttribute("data-vite-dev-id", id);
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  }
  style.textContent = content;
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    accept() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
    data: {},
  };
}
export function injectQuery(url) { return url; }
export class ErrorOverlay extends HTMLElement {}
`);
      });
    }
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === "true" ? false : { server: httpServer },
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`MarketMate AI server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start MarketMate AI server:", err);
  process.exit(1);
});
