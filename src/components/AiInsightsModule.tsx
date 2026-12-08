import { useRef, useState } from "react";
import { CheckSquare, Lightbulb, Loader2, Square } from "lucide-react";
import type { AiInsightsResult, BusinessProfile, ProductItem } from "../types";
import { SIMULATED_ANALYTICS } from "../data/defaults";
import { generateAnalyticsInsights } from "../services/api";
import { generateDemoInsights } from "../data/demoGenerators";
import {
  ContentSourceBanner,
  CopyButton,
  ErrorBanner,
  LoadingStateCard,
} from "./SharedUI";

interface AiInsightsModuleProps {
  business: BusinessProfile;
  products: ProductItem[];
  selectedProductId: string;
  period: "7d" | "30d" | "90d";
  onChangePeriod: (period: "7d" | "30d" | "90d") => void;
  insights: AiInsightsResult | null;
  onSaveInsights: (res: AiInsightsResult) => void;
  completedChecklist: Record<number, boolean>;
  onToggleChecklistItem: (idx: number) => void;
  demoMode: boolean;
  onEnableDemoMode: () => void;
}

export function AiInsightsModule({
  business,
  products,
  selectedProductId,
  period,
  onChangePeriod,
  insights,
  onSaveInsights,
  completedChecklist,
  onToggleChecklistItem,
  demoMode,
  onEnableDemoMode,
}: AiInsightsModuleProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inFlightRef = useRef(false);

  const selectedProduct =
    products.find((p) => p.id === selectedProductId) ||
    products[0] || {
      id: "default",
      name: "Core Product Offering",
      price: 20,
      currency: "$",
      category: business.category,
      description: business.description,
      createdAt: "",
    };

  const metrics = SIMULATED_ANALYTICS[period];

  async function handleAnalyze(forceDemo = false) {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setLoading(true);
    setError(null);

    try {
      if (demoMode || forceDemo) {
        await new Promise((resolve) => setTimeout(resolve, 350));
        const demoInsights = generateDemoInsights(
          business,
          selectedProduct,
          metrics
        );
        onSaveInsights(demoInsights);
        return;
      }

      const res = await generateAnalyticsInsights({
        business,
        product: selectedProduct,
        metrics,
      });
      onSaveInsights({
        ...res,
        source: "ai",
        generatedAt: new Date().toISOString(),
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to analyze campaign metrics."
      );
    } finally {
      inFlightRef.current = false;
      setLoading(false);
    }
  }

  function handleSwitchToDemo() {
    onEnableDemoMode();
    void handleAnalyze(true);
  }

  const recommendations = Array.isArray(insights?.recommendations)
    ? insights.recommendations
    : [];
  const nextWeekChecklist = Array.isArray(insights?.nextWeekChecklist)
    ? insights.nextWeekChecklist
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            AI Improvement Suggestions
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Review your simulated campaign metrics and generate concrete next steps to lift conversions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            {(
              [
                { id: "7d", label: "7 Days" },
                { id: "30d", label: "30 Days" },
                { id: "90d", label: "90 Days" },
              ] as { id: "7d" | "30d" | "90d"; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangePeriod(opt.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  period === opt.id
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={() => void handleAnalyze(false)}
            className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Lightbulb className="h-4 w-4" />
            )}
            <span>
              {loading
                ? "Analyzing..."
                : demoMode
                ? "Run Demo Analysis"
                : "Analyze Campaign Results"}
            </span>
          </button>
        </div>
      </div>

      <ContentSourceBanner source={insights?.source} demoModeActive={demoMode} />

      {/* Snapshot Summary Being Analyzed */}
      <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-4">
        <div>
          <div className="text-xs text-slate-500">Dataset ({metrics.periodLabel})</div>
          <div className="mt-0.5 text-xs font-medium text-teal-800">
            Simulated Demo Metrics
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500">Reach</div>
          <div className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
            {metrics.reach.toLocaleString()}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500">Engagement Rate</div>
          <div className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
            {metrics.engagementRate.toFixed(1)}%
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500">Conversion Rate</div>
          <div className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
            {metrics.conversionRate.toFixed(1)}%
          </div>
        </div>
      </div>

      <ErrorBanner
        message={error}
        onDismiss={() => setError(null)}
        onRetry={() => void handleAnalyze(false)}
        retrying={loading}
        onUseDemoMode={!demoMode ? handleSwitchToDemo : undefined}
      />

      {loading && (
        <LoadingStateCard
          title={
            demoMode
              ? "Preparing Demo Mode performance review"
              : "Auditing campaign performance"
          }
          subtitle={`Comparing channel engagement, clicks, and conversions for ${business.name || "your business"}...`}
        />
      )}

      {!loading && !insights && (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <h3 className="text-base font-semibold text-slate-900">
            No AI performance audit generated yet
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
            Click {demoMode ? "Run Demo Analysis" : "Analyze Campaign Results"} above to receive prioritized optimization advice and a next-week action checklist.
          </p>
        </div>
      )}

      {!loading && insights && (
        <div className="space-y-6">
          {/* Executive Summary */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-slate-900">
                Performance Diagnosis
              </h3>
              <CopyButton
                text={[
                  `Executive Summary: ${insights.executiveSummary}`,
                  `What's Working: ${insights.topWorkingArea}`,
                  `Biggest Opportunity: ${insights.biggestOpportunity}`,
                ].join("\n\n")}
                label="Copy Summary"
              />
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-700">
              {insights.executiveSummary}
            </p>

            <div className="mt-5 grid grid-cols-1 gap-5 border-t border-slate-100 pt-5 md:grid-cols-2">
              <div>
                <div className="text-xs font-medium text-emerald-700">
                  What Is Working Best
                </div>
                <p className="mt-1 text-sm leading-relaxed text-slate-700">
                  {insights.topWorkingArea}
                </p>
              </div>
              <div>
                <div className="text-xs font-medium text-amber-700">
                  Biggest Improvement Opportunity
                </div>
                <p className="mt-1 text-sm leading-relaxed text-slate-700">
                  {insights.biggestOpportunity}
                </p>
              </div>
            </div>
          </section>

          {/* Recommendations Grid */}
          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">
              Recommended Improvements
            </h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {recommendations.map((rec, idx) => {
                const copyText = `${rec.area} (${rec.priority} Priority)\nObservation: ${rec.observation}\nAction: ${rec.actionStep}\nExpected Impact: ${rec.expectedImpact}`;
                return (
                  <article
                    key={idx}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="text-xs font-medium text-teal-700">
                            {rec.priority} Priority
                          </span>
                          <h4 className="mt-1 text-base font-semibold text-slate-900">
                            {rec.area}
                          </h4>
                        </div>
                        <CopyButton text={copyText} />
                      </div>
                      <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                        {rec.observation}
                      </p>
                      <div className="mt-3 border-t border-slate-100 pt-3 text-sm">
                        <span className="font-medium text-slate-900">Action: </span>
                        <span className="text-slate-700">{rec.actionStep}</span>
                      </div>
                    </div>
                    <div className="mt-3 text-xs font-medium text-emerald-700">
                      Expected Impact: {rec.expectedImpact}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Interactive Next-Week Checklist */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Next-Week Execution Checklist
                </h3>
                <p className="text-xs text-slate-500">
                  Check off tasks as you apply them to your upcoming campaign
                </p>
              </div>
              <CopyButton
                text={nextWeekChecklist
                  .map((item, i) => `${i + 1}. ${item}`)
                  .join("\n")}
                label="Copy Checklist"
              />
            </div>

            <ul className="mt-4 divide-y divide-slate-100">
              {nextWeekChecklist.map((task, idx) => {
                const done = Boolean(completedChecklist[idx]);
                return (
                  <li key={idx} className="py-2.5">
                    <button
                      type="button"
                      onClick={() => onToggleChecklistItem(idx)}
                      className="flex w-full items-start gap-3 text-left text-sm transition-colors hover:text-teal-800"
                    >
                      {done ? (
                        <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      ) : (
                        <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                      )}
                      <span
                        className={
                          done ? "text-slate-400 line-through" : "text-slate-800"
                        }
                      >
                        {task}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}
