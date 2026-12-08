import type {
  AiInsightsResult,
  AnalyticsPeriodData,
  BusinessProfile,
  CampaignPlanItem,
  CustomerSegmentItem,
  CustomerSegmentsResult,
  GeneratedContentResult,
  OfferRecommendationItem,
  ProductItem,
} from "../types";

async function postJson<T>(url: string, payload: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return data;
}

function asString(val: unknown, fallback = ""): string {
  return typeof val === "string" ? val : fallback;
}

function asStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
}

export async function generateMarketingContent(params: {
  business: BusinessProfile;
  product: ProductItem;
  tone: string;
  extraNote?: string;
}): Promise<GeneratedContentResult> {
  const data = await postJson<Partial<GeneratedContentResult>>("/api/ai/content", params);
  return {
    source: "ai",
    instagramCaptions: Array.isArray(data.instagramCaptions)
      ? data.instagramCaptions.map((c) => ({
          angle: asString(c?.angle, "Social Angle"),
          caption: asString(c?.caption),
          callToAction: asString(c?.callToAction),
        }))
      : [],
    facebookPosts: Array.isArray(data.facebookPosts)
      ? data.facebookPosts.map((p) => ({
          headline: asString(p?.headline),
          body: asString(p?.body),
          callToAction: asString(p?.callToAction),
        }))
      : [],
    marketingSlogans: asStringArray(data.marketingSlogans),
    hashtags: asStringArray(data.hashtags),
    productAds: Array.isArray(data.productAds)
      ? data.productAds.map((a) => ({
          platform: asString(a?.platform, "Local Ad"),
          headline: asString(a?.headline),
          primaryText: asString(a?.primaryText),
          description: asString(a?.description),
        }))
      : [],
    generatedAt: new Date().toISOString(),
  };
}

export async function generateCampaignPlan(params: {
  business: BusinessProfile;
  product: ProductItem;
  goal: string;
  budgetLevel: string;
}): Promise<{ campaigns: CampaignPlanItem[] }> {
  const data = await postJson<{ campaigns?: unknown[] }>("/api/ai/campaigns", params);
  const campaigns: CampaignPlanItem[] = Array.isArray(data.campaigns)
    ? data.campaigns.map((raw) => {
        const c = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
        return {
          name: asString(c.name, "Local Marketing Campaign"),
          objective: asString(c.objective),
          platform: asString(c.platform, "Multi-Channel"),
          duration: asString(c.duration, "2 Weeks"),
          budgetGuidance: asString(c.budgetGuidance),
          suggestedStrategy: asString(c.suggestedStrategy),
          weeklyMilestones: asStringArray(c.weeklyMilestones),
          expectedOutcome: asString(c.expectedOutcome),
        };
      })
    : [];
  return { campaigns };
}

export async function generateCustomerSegments(params: {
  business: BusinessProfile;
  product: ProductItem;
}): Promise<CustomerSegmentsResult> {
  const data = await postJson<{ disclaimer?: unknown; segments?: unknown[] }>(
    "/api/ai/segments",
    params
  );

  const segments: CustomerSegmentItem[] = Array.isArray(data.segments)
    ? data.segments.map((raw) => {
        const s = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
        const share =
          typeof s.estimatedSharePercent === "number" &&
          Number.isFinite(s.estimatedSharePercent)
            ? s.estimatedSharePercent
            : 25;
        return {
          segmentName: asString(s.segmentName, "Estimated Buyer Group"),
          ageGroup: asString(s.ageGroup, "25–45"),
          estimatedSharePercent: share,
          locations: asStringArray(s.locations),
          interests: asStringArray(s.interests),
          buyingMotivation: asString(s.buyingMotivation),
          bestChannel: asString(s.bestChannel, "Local Social & Search"),
          messagingAngle: asString(s.messagingAngle),
        };
      })
    : [];

  return {
    disclaimer:
      asString(data.disclaimer).trim() ||
      "Estimated market segments based on your business profile and product details.",
    segments,
    source: "ai",
    generatedAt: new Date().toISOString(),
  };
}

export async function generateOfferRecommendations(params: {
  business: BusinessProfile;
  product: ProductItem;
  objective: string;
}): Promise<{ offers: OfferRecommendationItem[] }> {
  const data = await postJson<{ offers?: unknown[] }>("/api/ai/offers", params);
  const offers: OfferRecommendationItem[] = Array.isArray(data.offers)
    ? data.offers.map((raw) => {
        const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
        return {
          offerTitle: asString(o.offerTitle, "Promotional Offer"),
          offerType: asString(o.offerType, "Special Deal"),
          promoPriceDisplay: asString(o.promoPriceDisplay),
          discountSummary: asString(o.discountSummary),
          marginProtectionNote: asString(o.marginProtectionNote),
          howToPromote: asString(o.howToPromote),
          urgencyHook: asString(o.urgencyHook),
        };
      })
    : [];
  return { offers };
}

export async function generateAnalyticsInsights(params: {
  business: BusinessProfile;
  product: ProductItem;
  metrics: AnalyticsPeriodData;
}): Promise<AiInsightsResult> {
  const data = await postJson<Record<string, unknown>>("/api/ai/insights", params);
  const recs = Array.isArray(data.recommendations)
    ? data.recommendations.map((raw) => {
        const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
        return {
          area: asString(r.area, "Campaign Optimization"),
          priority: asString(r.priority, "Medium"),
          observation: asString(r.observation),
          actionStep: asString(r.actionStep),
          expectedImpact: asString(r.expectedImpact),
        };
      })
    : [];

  return {
    source: "ai",
    executiveSummary: asString(data.executiveSummary),
    topWorkingArea: asString(data.topWorkingArea),
    biggestOpportunity: asString(data.biggestOpportunity),
    recommendations: recs,
    nextWeekChecklist: asStringArray(data.nextWeekChecklist),
    generatedAt: new Date().toISOString(),
  };
}
