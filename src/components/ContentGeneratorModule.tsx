import { useRef, useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import type { BusinessProfile, GeneratedContentResult, ProductItem } from "../types";
import { generateMarketingContent } from "../services/api";
import { generateDemoMarketingContent } from "../data/demoGenerators";
import {
  ContentSourceBanner,
  CopyButton,
  ErrorBanner,
  LoadingStateCard,
  ProductSelectorBar,
} from "./SharedUI";

interface ContentGeneratorModuleProps {
  business: BusinessProfile;
  products: ProductItem[];
  selectedProductId: string;
  onSelectProduct: (id: string) => void;
  onGoToProducts: () => void;
  content: GeneratedContentResult | null;
  onSaveContent: (res: GeneratedContentResult) => void;
  demoMode: boolean;
  onEnableDemoMode: () => void;
}

const TONES = [
  "Warm & Approachable",
  "Energetic & Promotional",
  "Artisan & Story-Driven",
  "Friendly Neighborhood Local",
  "Clean & Direct",
];

type ContentTab = "all" | "instagram" | "facebook" | "slogans" | "ads";

export function ContentGeneratorModule({
  business,
  products,
  selectedProductId,
  onSelectProduct,
  onGoToProducts,
  content,
  onSaveContent,
  demoMode,
  onEnableDemoMode,
}: ContentGeneratorModuleProps) {
  const [tone, setTone] = useState(TONES[0]);
  const [extraNote, setExtraNote] = useState("");
  const [activeTab, setActiveTab] = useState<ContentTab>("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inFlightRef = useRef(false);

  const selectedProduct =
    products.find((p) => p.id === selectedProductId) || products[0];

  async function handleGenerate(forceDemo = false) {
    if (inFlightRef.current) return;
    if (!selectedProduct) {
      setError("Please add a product first so we can generate tailored copy.");
      return;
    }

    inFlightRef.current = true;
    setLoading(true);
    setError(null);

    try {
      if (demoMode || forceDemo) {
        await new Promise((resolve) => setTimeout(resolve, 350));
        const demoResult = generateDemoMarketingContent(
          business,
          selectedProduct,
          tone,
          extraNote.trim() || undefined
        );
        onSaveContent(demoResult);
        return;
      }

      const result = await generateMarketingContent({
        business,
        product: selectedProduct,
        tone,
        extraNote: extraNote.trim() || undefined,
      });
      onSaveContent({
        ...result,
        source: "ai",
        generatedAt: new Date().toISOString(),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate AI content.");
    } finally {
      inFlightRef.current = false;
      setLoading(false);
    }
  }

  function handleSwitchToDemo() {
    onEnableDemoMode();
    void handleGenerate(true);
  }

  const instagramCaptions = Array.isArray(content?.instagramCaptions)
    ? content.instagramCaptions
    : [];
  const facebookPosts = Array.isArray(content?.facebookPosts)
    ? content.facebookPosts
    : [];
  const marketingSlogans = Array.isArray(content?.marketingSlogans)
    ? content.marketingSlogans
    : [];
  const hashtags = Array.isArray(content?.hashtags) ? content.hashtags : [];
  const productAds = Array.isArray(content?.productAds) ? content.productAds : [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">AI Content Generator</h2>
        <p className="mt-1 text-sm text-slate-600">
          Generate ready-to-publish Instagram captions, Facebook posts, slogans, hashtags, and ad variations tailored to your selected product.
        </p>
      </div>

      <ProductSelectorBar
        products={products}
        selectedProductId={selectedProduct?.id || ""}
        onSelect={onSelectProduct}
        onAddProductClick={onGoToProducts}
      />

      <ContentSourceBanner source={content?.source} demoModeActive={demoMode} />

      {/* Generator Controls */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
          <div className="md:col-span-4">
            <label htmlFor="content-tone" className="block text-xs font-medium text-slate-700">
              Brand Tone
            </label>
            <select
              id="content-tone"
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
            >
              {TONES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-5">
            <label htmlFor="content-note" className="block text-xs font-medium text-slate-700">
              Seasonal Hook or Focus (Optional)
            </label>
            <input
              id="content-note"
              type="text"
              value={extraNote}
              onChange={(e) => setExtraNote(e.target.value)}
              placeholder="e.g., Weekend pre-orders close Friday at 4pm"
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <button
              type="button"
              disabled={loading || !selectedProduct}
              onClick={() => void handleGenerate(false)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              <span>
                {loading
                  ? "Generating..."
                  : demoMode
                  ? "Generate Demo Copy"
                  : "Generate Copy"}
              </span>
            </button>
          </div>
        </div>
      </div>

      <ErrorBanner
        message={error}
        onDismiss={() => setError(null)}
        onRetry={() => void handleGenerate(false)}
        retrying={loading}
        onUseDemoMode={!demoMode ? handleSwitchToDemo : undefined}
      />

      {loading && (
        <LoadingStateCard
          title={
            demoMode
              ? "Preparing Demo Mode sample copy"
              : "Crafting marketing copy with Gemini AI"
          }
          subtitle={`Writing captions, Facebook posts, slogans, hashtags, and ad variations for ${selectedProduct?.name || "your product"}...`}
        />
      )}

      {!loading && !content && (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <h3 className="text-base font-semibold text-slate-900">
            No generated copy yet
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
            Choose your brand tone above and click{" "}
            {demoMode ? "Generate Demo Copy" : "Generate Copy"} to create ready-to-post social captions, slogans, hashtags, and ads.
          </p>
        </div>
      )}

      {!loading && content && (
        <div className="space-y-6">
          {/* Interactive Filter Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: "all", label: "All Formats" },
                  { id: "instagram", label: "Instagram" },
                  { id: "facebook", label: "Facebook" },
                  { id: "slogans", label: "Slogans & Tags" },
                  { id: "ads", label: "Product Ads" },
                ] as { id: ContentTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === tab.id
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>{content.source === "demo" ? "Demo Sample" : "AI Generated"}</span>
              {content.generatedAt && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{new Date(content.generatedAt).toLocaleTimeString()}</span>
                </>
              )}
            </div>
          </div>

          {/* Instagram Captions */}
          {(activeTab === "all" || activeTab === "instagram") && (
            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">
                Instagram Captions
              </h3>
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                {instagramCaptions.map((item, idx) => {
                  const fullText = `${item.caption}\n\n${item.callToAction}`;
                  return (
                    <div
                      key={idx}
                      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-teal-700">
                            {item.angle}
                          </span>
                          <CopyButton text={fullText} />
                        </div>
                        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                          {item.caption}
                        </p>
                      </div>
                      <p className="mt-4 border-t border-slate-100 pt-3 text-xs font-medium text-slate-900">
                        CTA: {item.callToAction}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Facebook Posts */}
          {(activeTab === "all" || activeTab === "facebook") && (
            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">
                Facebook Promotional Posts
              </h3>
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {facebookPosts.map((post, idx) => {
                  const fullPost = `${post.headline}\n\n${post.body}\n\n${post.callToAction}`;
                  return (
                    <div
                      key={idx}
                      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <h4 className="text-base font-semibold text-slate-900">
                            {post.headline}
                          </h4>
                          <CopyButton text={fullPost} />
                        </div>
                        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                          {post.body}
                        </p>
                      </div>
                      <p className="mt-4 border-t border-slate-100 pt-3 text-xs font-medium text-emerald-700">
                        {post.callToAction}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Slogans & Hashtags */}
          {(activeTab === "all" || activeTab === "slogans") && (
            <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Marketing Slogans
                  </h3>
                  <CopyButton
                    text={marketingSlogans.join("\n")}
                    label="Copy All"
                  />
                </div>
                <ul className="mt-4 divide-y divide-slate-100">
                  {marketingSlogans.map((slogan, i) => (
                    <li
                      key={i}
                      className="flex items-center justify-between gap-3 py-2.5 text-sm text-slate-800"
                    >
                      <span>{slogan}</span>
                      <CopyButton text={slogan} />
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Hashtags ({hashtags.length})
                  </h3>
                  <CopyButton
                    text={hashtags.join(" ")}
                    label="Copy All Tags"
                  />
                </div>
                <p className="mt-4 font-mono text-sm leading-loose text-teal-800">
                  {hashtags.join("  ")}
                </p>
              </div>
            </section>
          )}

          {/* Product Ads */}
          {(activeTab === "all" || activeTab === "ads") && (
            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">
                Product Advertisements
              </h3>
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {productAds.map((ad, idx) => {
                  const adCopy = `${ad.headline}\n${ad.primaryText}\n${ad.description}`;
                  return (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200 bg-white p-5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-teal-700">
                          {ad.platform}
                        </span>
                        <CopyButton text={adCopy} label="Copy Ad" />
                      </div>
                      <h4 className="mt-2 text-base font-semibold text-slate-900">
                        {ad.headline}
                      </h4>
                      <p className="mt-2 text-sm leading-relaxed text-slate-700">
                        {ad.primaryText}
                      </p>
                      <p className="mt-3 border-t border-slate-100 pt-3 text-xs text-slate-500">
                        {ad.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
