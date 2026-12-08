import { useRef, useState } from "react";
import { Loader2, Tag } from "lucide-react";
import type {
  BusinessProfile,
  ContentSource,
  OfferRecommendationItem,
  ProductItem,
} from "../types";
import { generateOfferRecommendations } from "../services/api";
import { generateDemoOfferRecommendations } from "../data/demoGenerators";
import {
  ContentSourceBanner,
  CopyButton,
  ErrorBanner,
  LoadingStateCard,
  ProductSelectorBar,
} from "./SharedUI";

interface OfferRecommendationModuleProps {
  business: BusinessProfile;
  products: ProductItem[];
  selectedProductId: string;
  onSelectProduct: (id: string) => void;
  onGoToProducts: () => void;
  offers: OfferRecommendationItem[];
  onSaveOffers: (items: OfferRecommendationItem[], source?: ContentSource) => void;
  offersSource?: ContentSource;
  demoMode: boolean;
  onEnableDemoMode: () => void;
}

const OFFER_OBJECTIVES = [
  "Increase average order value & bundle sales",
  "Attract first-time neighborhood customers",
  "Boost slower mid-week traffic",
  "Reward loyal repeat buyers",
];

export function OfferRecommendationModule({
  business,
  products,
  selectedProductId,
  onSelectProduct,
  onGoToProducts,
  offers,
  onSaveOffers,
  offersSource,
  demoMode,
  onEnableDemoMode,
}: OfferRecommendationModuleProps) {
  const [objective, setObjective] = useState(OFFER_OBJECTIVES[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inFlightRef = useRef(false);

  const selectedProduct =
    products.find((p) => p.id === selectedProductId) || products[0];

  async function handleGenerate(forceDemo = false) {
    if (inFlightRef.current) return;
    if (!selectedProduct) {
      setError("Please add a product first to generate pricing-based offers.");
      return;
    }

    inFlightRef.current = true;
    setLoading(true);
    setError(null);

    try {
      if (demoMode || forceDemo) {
        await new Promise((resolve) => setTimeout(resolve, 350));
        const demoOffers = generateDemoOfferRecommendations(
          business,
          selectedProduct,
          objective
        );
        onSaveOffers(demoOffers, "demo");
        return;
      }

      const res = await generateOfferRecommendations({
        business,
        product: selectedProduct,
        objective,
      });
      onSaveOffers(res.offers || [], "ai");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to recommend offers.");
    } finally {
      inFlightRef.current = false;
      setLoading(false);
    }
  }

  function handleSwitchToDemo() {
    onEnableDemoMode();
    void handleGenerate(true);
  }

  const safeOffers = Array.isArray(offers) ? offers : [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Offer Recommendations</h2>
        <p className="mt-1 text-sm text-slate-600">
          Generate margin-smart discounts, product bundles, and seasonal promotions calculated from your product price.
        </p>
      </div>

      <ProductSelectorBar
        products={products}
        selectedProductId={selectedProduct?.id || ""}
        onSelect={onSelectProduct}
        onAddProductClick={onGoToProducts}
      />

      <ContentSourceBanner source={offersSource} demoModeActive={demoMode} />

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
          <div className="md:col-span-3">
            <div className="text-xs font-medium text-slate-500">Base Product Price</div>
            <div className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {selectedProduct
                ? `${selectedProduct.currency || "$"}${Number(selectedProduct.price || 0).toFixed(2)}`
                : "—"}
            </div>
          </div>

          <div className="md:col-span-6">
            <label htmlFor="offer-obj" className="block text-xs font-medium text-slate-700">
              Promotion Objective
            </label>
            <select
              id="offer-obj"
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
            >
              {OFFER_OBJECTIVES.map((obj) => (
                <option key={obj} value={obj}>
                  {obj}
                </option>
              ))}
            </select>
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
                <Tag className="h-4 w-4" />
              )}
              <span>
                {loading
                  ? "Calculating..."
                  : demoMode
                  ? "Suggest Demo Offers"
                  : "Suggest Offers"}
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
              ? "Preparing Demo Mode promotions"
              : "Designing margin-safe promotions"
          }
          subtitle={`Calculating bundle pricing and discount structures for ${selectedProduct?.name || "your item"}...`}
        />
      )}

      {!loading && safeOffers.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <h3 className="text-base font-semibold text-slate-900">
            No offer recommendations yet
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
            Pick an objective above and click{" "}
            {demoMode ? "Suggest Demo Offers" : "Suggest Offers"} to generate concrete bundle pricing and promotional hooks.
          </p>
        </div>
      )}

      {!loading && safeOffers.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {safeOffers.map((offer, idx) => {
            const copyText = `${offer.offerTitle} (${offer.promoPriceDisplay})\n${offer.discountSummary}\n${offer.urgencyHook}`;
            return (
              <article
                key={idx}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-medium text-teal-700">
                        {offer.offerType}
                      </div>
                      <h3 className="mt-1 text-base font-semibold text-slate-900">
                        {offer.offerTitle}
                      </h3>
                    </div>
                    <CopyButton text={copyText} label="Copy Offer" />
                  </div>

                  <div className="mt-3 font-mono text-lg font-semibold text-emerald-700 tabular-nums">
                    {offer.promoPriceDisplay}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700">
                    {offer.discountSummary}
                  </p>

                  <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-4 text-xs">
                    <div>
                      <span className="font-semibold text-slate-700">
                        Margin Protection:{" "}
                      </span>
                      <span className="text-slate-600">
                        {offer.marginProtectionNote}
                      </span>
                    </div>
                    <div>
                      <span className="font-semibold text-slate-700">
                        How to Promote:{" "}
                      </span>
                      <span className="text-slate-600">{offer.howToPromote}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-3 text-xs font-medium text-slate-900">
                  Urgency Hook: {offer.urgencyHook}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
