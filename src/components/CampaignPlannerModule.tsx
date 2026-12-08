import { useRef, useState } from "react";
import { Loader2, Megaphone } from "lucide-react";
import type {
  BusinessProfile,
  CampaignPlanItem,
  ContentSource,
  ProductItem,
} from "../types";
import { generateCampaignPlan } from "../services/api";
import { generateDemoCampaignPlan } from "../data/demoGenerators";
import {
  ContentSourceBanner,
  CopyButton,
  ErrorBanner,
  LoadingStateCard,
  ProductSelectorBar,
} from "./SharedUI";

interface CampaignPlannerModuleProps {
  business: BusinessProfile;
  products: ProductItem[];
  selectedProductId: string;
  onSelectProduct: (id: string) => void;
  onGoToProducts: () => void;
  campaigns: CampaignPlanItem[];
  onSaveCampaigns: (items: CampaignPlanItem[], source?: ContentSource) => void;
  campaignsSource?: ContentSource;
  demoMode: boolean;
  onEnableDemoMode: () => void;
}

const GOALS = [
  "Increase local foot traffic & weekend orders",
  "Launch featured product to neighborhood buyers",
  "Boost repeat orders from existing customers",
  "Drive weekday slow-hour sales",
];

const BUDGETS = [
  "Organic Only ($0 ad spend)",
  "Bootstrap ($50 - $150)",
  "Local Growth ($150 - $400)",
];

export function CampaignPlannerModule({
  business,
  products,
  selectedProductId,
  onSelectProduct,
  onGoToProducts,
  campaigns,
  onSaveCampaigns,
  campaignsSource,
  demoMode,
  onEnableDemoMode,
}: CampaignPlannerModuleProps) {
  const [goal, setGoal] = useState(GOALS[0]);
  const [budgetLevel, setBudgetLevel] = useState(BUDGETS[1]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inFlightRef = useRef(false);

  const selectedProduct =
    products.find((p) => p.id === selectedProductId) || products[0];

  async function handlePlan(forceDemo = false) {
    if (inFlightRef.current) return;
    if (!selectedProduct) {
      setError("Please add at least one product first.");
      return;
    }

    inFlightRef.current = true;
    setLoading(true);
    setError(null);

    try {
      if (demoMode || forceDemo) {
        await new Promise((resolve) => setTimeout(resolve, 350));
        const demoCampaigns = generateDemoCampaignPlan(
          business,
          selectedProduct,
          goal,
          budgetLevel
        );
        onSaveCampaigns(demoCampaigns, "demo");
        return;
      }

      const res = await generateCampaignPlan({
        business,
        product: selectedProduct,
        goal,
        budgetLevel,
      });
      onSaveCampaigns(res.campaigns || [], "ai");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to plan campaigns.");
    } finally {
      inFlightRef.current = false;
      setLoading(false);
    }
  }

  function handleSwitchToDemo() {
    onEnableDemoMode();
    void handlePlan(true);
  }

  const safeCampaigns = Array.isArray(campaigns) ? campaigns : [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Campaign Planner</h2>
        <p className="mt-1 text-sm text-slate-600">
          Build structured multi-channel campaigns tailored to your business type, product, and neighborhood audience.
        </p>
      </div>

      <ProductSelectorBar
        products={products}
        selectedProductId={selectedProduct?.id || ""}
        onSelect={onSelectProduct}
        onAddProductClick={onGoToProducts}
      />

      <ContentSourceBanner source={campaignsSource} demoModeActive={demoMode} />

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
          <div className="md:col-span-5">
            <label htmlFor="camp-goal" className="block text-xs font-medium text-slate-700">
              Campaign Goal
            </label>
            <select
              id="camp-goal"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
            >
              {GOALS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-4">
            <label htmlFor="camp-budget" className="block text-xs font-medium text-slate-700">
              Budget Guidance
            </label>
            <select
              id="camp-budget"
              value={budgetLevel}
              onChange={(e) => setBudgetLevel(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
            >
              {BUDGETS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <button
              type="button"
              disabled={loading || !selectedProduct}
              onClick={() => void handlePlan(false)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Megaphone className="h-4 w-4" />
              )}
              <span>
                {loading
                  ? "Planning..."
                  : demoMode
                  ? "Generate Demo Plans"
                  : "Generate Campaigns"}
              </span>
            </button>
          </div>
        </div>
      </div>

      <ErrorBanner
        message={error}
        onDismiss={() => setError(null)}
        onRetry={() => void handlePlan(false)}
        retrying={loading}
        onUseDemoMode={!demoMode ? handleSwitchToDemo : undefined}
      />

      {loading && (
        <LoadingStateCard
          title={
            demoMode
              ? "Building Demo Mode campaign plans"
              : "Building marketing campaign plans"
          }
          subtitle="Selecting channels, objectives, durations, and weekly execution milestones..."
        />
      )}

      {!loading && safeCampaigns.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <h3 className="text-base font-semibold text-slate-900">
            No campaign plans generated yet
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
            Select your goal and budget tier above, then click{" "}
            {demoMode ? "Generate Demo Plans" : "Generate Campaigns"} to create 3 actionable marketing plans.
          </p>
        </div>
      )}

      {!loading && safeCampaigns.length > 0 && (
        <div className="space-y-4">
          {safeCampaigns.map((camp, idx) => {
            const milestones = Array.isArray(camp?.weeklyMilestones)
              ? camp.weeklyMilestones
              : [];
            const copyText = [
              `Campaign: ${camp.name}`,
              `Objective: ${camp.objective}`,
              `Platform: ${camp.platform}`,
              `Duration: ${camp.duration}`,
              `Budget: ${camp.budgetGuidance}`,
              `Strategy: ${camp.suggestedStrategy}`,
              `Milestones:\n${milestones.map((m, i) => `${i + 1}. ${m}`).join("\n")}`,
              `Expected Outcome: ${camp.expectedOutcome}`,
            ].join("\n\n");

            return (
              <article
                key={idx}
                className="rounded-xl border border-slate-200 bg-white p-6"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-medium text-teal-700">{camp.platform}</span>
                      <span aria-hidden="true">·</span>
                      <span>{camp.duration}</span>
                      <span aria-hidden="true">·</span>
                      <span>{camp.budgetGuidance}</span>
                    </div>
                    <h3 className="mt-1.5 text-lg font-semibold text-slate-900">
                      {camp.name}
                    </h3>
                  </div>
                  <CopyButton text={copyText} label="Copy Plan" />
                </div>

                <div className="mt-4 grid grid-cols-1 gap-5 border-t border-slate-100 pt-4 md:grid-cols-12">
                  <div className="md:col-span-7 space-y-3">
                    <div>
                      <div className="text-xs font-medium text-slate-500">Objective</div>
                      <p className="mt-1 text-sm font-medium text-slate-900">
                        {camp.objective}
                      </p>
                    </div>
                    <div>
                      <div className="text-xs font-medium text-slate-500">
                        Suggested Strategy
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-slate-700">
                        {camp.suggestedStrategy}
                      </p>
                    </div>
                    <div>
                      <div className="text-xs font-medium text-slate-500">
                        Expected Outcome
                      </div>
                      <p className="mt-1 text-sm text-emerald-800">
                        {camp.expectedOutcome}
                      </p>
                    </div>
                  </div>

                  <div className="md:col-span-5">
                    <div className="text-xs font-medium text-slate-500">
                      Execution Milestones
                    </div>
                    <ol className="mt-2 space-y-2">
                      {milestones.map((step, sIdx) => (
                        <li
                          key={sIdx}
                          className="flex items-start gap-2.5 text-sm text-slate-700"
                        >
                          <span className="font-mono text-xs font-semibold text-teal-700 mt-0.5 tabular-nums">
                            0{sIdx + 1}
                          </span>
                          <span className="leading-relaxed">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
