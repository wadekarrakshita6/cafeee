import { useRef, useState } from "react";
import { Info, Loader2, Users } from "lucide-react";
import type {
  BusinessProfile,
  CustomerSegmentsResult,
  ProductItem,
} from "../types";
import { generateCustomerSegments } from "../services/api";
import { getDefaultCustomerSegments } from "../data/demoGenerators";
import {
  ContentSourceBanner,
  CopyButton,
  ErrorBanner,
  LoadingStateCard,
  ProductSelectorBar,
} from "./SharedUI";

interface CustomerSegmentationModuleProps {
  business: BusinessProfile;
  products: ProductItem[];
  selectedProductId: string;
  onSelectProduct: (id: string) => void;
  onGoToProducts: () => void;
  segmentsData: CustomerSegmentsResult | null;
  onSaveSegments: (data: CustomerSegmentsResult) => void;
  demoMode: boolean;
  onEnableDemoMode: () => void;
}

export function CustomerSegmentationModule({
  business,
  products,
  selectedProductId,
  onSelectProduct,
  onGoToProducts,
  segmentsData,
  onSaveSegments,
  demoMode,
  onEnableDemoMode,
}: CustomerSegmentationModuleProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inFlightRef = useRef(false);

  const selectedProduct =
    products.find((p) => p.id === selectedProductId) || products[0];

  const validSegments = Array.isArray(segmentsData?.segments)
    ? segmentsData.segments.filter(
        (seg): seg is NonNullable<typeof seg> =>
          Boolean(seg) && typeof seg === "object"
      )
    : [];

  function handleLoadFallback(source: "demo" | "fallback" = "fallback") {
    const fallbackProduct: ProductItem = selectedProduct || {
      id: "default-product",
      name: "Featured Product",
      price: 20,
      currency: "$",
      category: business.category || "Local Offering",
      description: business.description || "Signature local item",
      createdAt: "",
    };
    const result = getDefaultCustomerSegments(business, fallbackProduct, source);
    onSaveSegments(result);
  }

  async function handleGenerate(forceDemo = false) {
    if (inFlightRef.current) return;
    if (!selectedProduct) {
      setError("Please add a product first to identify customer segments.");
      return;
    }

    inFlightRef.current = true;
    setLoading(true);
    setError(null);

    try {
      if (demoMode || forceDemo) {
        await new Promise((resolve) => setTimeout(resolve, 350));
        handleLoadFallback("demo");
        return;
      }

      const res = await generateCustomerSegments({
        business,
        product: selectedProduct,
      });

      if (!res || !Array.isArray(res.segments) || res.segments.length === 0) {
        handleLoadFallback("fallback");
        setError(
          "Gemini returned an empty segment list, so default fallback customer segments are shown below."
        );
        return;
      }

      onSaveSegments(res);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Gemini AI is temporarily unavailable.";
      if (validSegments.length === 0) {
        handleLoadFallback("fallback");
        setError(
          `${msg} Showing default estimated customer segments below so you can continue working.`
        );
      } else {
        setError(msg);
      }
    } finally {
      inFlightRef.current = false;
      setLoading(false);
    }
  }

  function handleSwitchToDemo() {
    onEnableDemoMode();
    void handleGenerate(true);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Customer Segmentation
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Identify high-potential buyer groups based on your product, location, and target audience.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => {
              setError(null);
              handleLoadFallback(demoMode ? "demo" : "fallback");
            }}
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            Load Default Segments
          </button>

          <button
            type="button"
            disabled={loading || !selectedProduct}
            onClick={() => void handleGenerate(false)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Users className="h-4 w-4" />
            )}
            <span>
              {loading
                ? "Analyzing..."
                : demoMode
                ? "Generate Demo Segments"
                : "Identify Segments"}
            </span>
          </button>
        </div>
      </div>

      <ProductSelectorBar
        products={products}
        selectedProductId={selectedProduct?.id || ""}
        onSelect={onSelectProduct}
        onAddProductClick={onGoToProducts}
      />

      <ContentSourceBanner
        source={segmentsData?.source}
        demoModeActive={demoMode}
      />

      {/* Explicit Estimated Segments Notice */}
      <div className="flex items-start gap-2.5 rounded-xl border border-teal-200 bg-teal-50/60 px-4 py-3 text-xs leading-relaxed text-teal-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
        <p>
          <span className="font-semibold">Estimated Segments Notice:</span>{" "}
          {segmentsData?.disclaimer ||
            "All demographic groups, locations, interests, and audience share percentages below are estimated market segments based on your business profile and product details—not live customer tracking data."}
        </p>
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
          title="Estimating local customer segments"
          subtitle="Grouping prospective buyers by age range, neighborhood location, interests, and channel fit..."
        />
      )}

      {!loading && validSegments.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <h3 className="text-base font-semibold text-slate-900">
            Ready to map your estimated customer segments
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
            Click {demoMode ? "Generate Demo Segments" : "Identify Segments"} or Load Default Segments to view buyer groups for{" "}
            {selectedProduct?.name || "your product"}.
          </p>
        </div>
      )}

      {!loading && validSegments.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {validSegments.map((seg, idx) => {
            const locations = Array.isArray(seg.locations)
              ? seg.locations
              : [];
            const interests = Array.isArray(seg.interests)
              ? seg.interests
              : [];
            const sharePercent =
              typeof seg.estimatedSharePercent === "number" &&
              Number.isFinite(seg.estimatedSharePercent)
                ? seg.estimatedSharePercent
                : 25;
            const segmentName = seg.segmentName || "Estimated Buyer Segment";
            const ageGroup = seg.ageGroup || "25–45";
            const buyingMotivation =
              seg.buyingMotivation ||
              "Seeking reliable neighborhood quality and convenience.";
            const bestChannel =
              seg.bestChannel || "Instagram & Google Local Search";
            const messagingAngle =
              seg.messagingAngle || "Highlight local craft and value.";

            const copyText = [
              `Estimated Segment: ${segmentName} (${sharePercent}%)`,
              `Age Group: ${ageGroup}`,
              `Locations: ${locations.join(", ")}`,
              `Interests: ${interests.join(", ")}`,
              `Buying Motivation: ${buyingMotivation}`,
              `Best Channel: ${bestChannel}`,
              `Messaging Angle: ${messagingAngle}`,
            ].join("\n");

            return (
              <article
                key={idx}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs text-slate-500">
                        Estimated Segment · Age {ageGroup}
                      </div>
                      <h3 className="mt-1 text-base font-semibold text-slate-900">
                        {segmentName}
                      </h3>
                    </div>
                    <CopyButton text={copyText} />
                  </div>

                  {/* Estimated Share Progress Bar */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">
                        Estimated Audience Share
                      </span>
                      <span className="font-mono font-semibold text-teal-700 tabular-nums">
                        ~{sharePercent}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-teal-600"
                        style={{
                          width: `${Math.min(100, Math.max(5, sharePercent))}%`,
                        }}
                      />
                    </div>
                  </div>

                  <dl className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-sm">
                    <div>
                      <dt className="text-xs font-medium text-slate-500">
                        Key Locations
                      </dt>
                      <dd className="mt-0.5 text-slate-800">
                        {locations.length > 0
                          ? locations.join(" · ")
                          : "Local neighborhood"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-slate-500">
                        Interests & Lifestyle
                      </dt>
                      <dd className="mt-0.5 text-slate-800">
                        {interests.length > 0
                          ? interests.join(" · ")
                          : "General local interest"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-slate-500">
                        Buying Motivation
                      </dt>
                      <dd className="mt-0.5 text-slate-700 leading-relaxed">
                        {buyingMotivation}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-3 text-xs">
                  <span className="font-medium text-emerald-700">
                    Best Channel: {bestChannel}
                  </span>
                  <p className="mt-1 text-slate-600">Angle: {messagingAngle}</p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
