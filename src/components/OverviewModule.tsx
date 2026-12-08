import {
  ArrowRight,
  BarChart3,
  Building2,
  Lightbulb,
  Megaphone,
  Package,
  Sparkles,
  Tag,
  Users,
} from "lucide-react";
import type {
  AiInsightsResult,
  BusinessProfile,
  CampaignPlanItem,
  GeneratedContentResult,
  ModuleId,
  ProductItem,
} from "../types";
import { SIMULATED_ANALYTICS } from "../data/defaults";

interface OverviewModuleProps {
  business: BusinessProfile;
  products: ProductItem[];
  generatedContent: GeneratedContentResult | null;
  campaigns: CampaignPlanItem[];
  insights: AiInsightsResult | null;
  onNavigate: (id: ModuleId) => void;
}

export function OverviewModule({
  business,
  products,
  generatedContent,
  campaigns,
  insights,
  onNavigate,
}: OverviewModuleProps) {
  const analytics = SIMULATED_ANALYTICS["30d"];

  const workflowCards: {
    id: ModuleId;
    title: string;
    description: string;
    status: string;
    icon: typeof Building2;
    actionLabel: string;
  }[] = [
    {
      id: "business",
      title: "Business Profile",
      description: business.name
        ? `${business.name} · ${business.category}`
        : "Set up your shop details and audience",
      status: business.name ? "Configured" : "Action needed",
      icon: Building2,
      actionLabel: "Edit Profile",
    },
    {
      id: "products",
      title: "Product Catalog",
      description:
        products.length > 0
          ? `${products.length} product${products.length > 1 ? "s" : ""} ready for marketing`
          : "Add products or services with pricing",
      status: products.length > 0 ? `${products.length} saved` : "Empty",
      icon: Package,
      actionLabel: "Manage Products",
    },
    {
      id: "content",
      title: "AI Content Generator",
      description:
        "Instagram captions, Facebook posts, slogans, hashtags, and ad copy.",
      status: generatedContent ? "Ready to copy" : "Not generated",
      icon: Sparkles,
      actionLabel: "Generate Copy",
    },
    {
      id: "campaigns",
      title: "Campaign Planner",
      description:
        "Multi-channel local campaigns with weekly milestones and strategy.",
      status: campaigns.length > 0 ? `${campaigns.length} plans` : "Ready to plan",
      icon: Megaphone,
      actionLabel: "Plan Campaign",
    },
    {
      id: "segments",
      title: "Customer Segmentation",
      description:
        "Estimated local buyer groups by age, location, and buying triggers.",
      status: "Estimated segments",
      icon: Users,
      actionLabel: "View Segments",
    },
    {
      id: "offers",
      title: "Offer Recommendations",
      description:
        "Margin-safe discounts, bundles, and seasonal promotions tailored to price.",
      status: "Pricing assistant",
      icon: Tag,
      actionLabel: "Suggest Offers",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Summary Row */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 md:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2">
            <div className="text-xs font-medium text-teal-700">
              {business.category || "Small Business Workspace"}
              {business.location ? ` · ${business.location}` : ""}
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl text-balance">
              {business.name
                ? `Welcome back, ${business.name}`
                : "Set up your MarketMate AI workspace"}
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 md:text-base">
              {business.description ||
                "Enter your business profile and products to generate tailored social posts, campaign plans, customer segments, and profit-smart promotions."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate("content")}
              className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-700 transition-colors whitespace-nowrap shrink-0"
            >
              <Sparkles className="h-4 w-4" />
              <span>Create AI Content</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("analytics")}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <BarChart3 className="h-4 w-4 text-emerald-600" />
              <span>View Analytics</span>
            </button>
          </div>
        </div>
      </section>

      {/* 4-Column KPI Strip (Simulated Demo Snapshot) */}
      <section aria-labelledby="kpi-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 id="kpi-heading" className="text-sm font-semibold text-slate-900">
            30-Day Campaign Snapshot
          </h3>
          <span className="text-xs text-slate-500">
            Simulated campaign metrics (demo data)
          </span>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="text-xs font-medium text-slate-500">Campaign Reach</div>
            <div className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {analytics.reach.toLocaleString()}
            </div>
            <div className="mt-1 text-xs text-emerald-700">+14.2% vs prior 30d</div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="text-xs font-medium text-slate-500">Engagement Rate</div>
            <div className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {analytics.engagementRate.toFixed(1)}%
            </div>
            <div className="mt-1 text-xs text-emerald-700">Above 3.2% local avg</div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="text-xs font-medium text-slate-500">Link & Map Clicks</div>
            <div className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {analytics.clicks.toLocaleString()}
            </div>
            <div className="mt-1 text-xs text-teal-700">6.6% click-through</div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="text-xs font-medium text-slate-500">Conversion Rate</div>
            <div className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {analytics.conversionRate.toFixed(1)}%
            </div>
            <div className="mt-1 text-xs text-slate-500">Simulated order inquiries</div>
          </div>
        </div>
      </section>

      {/* Modules Grid */}
      <section aria-labelledby="modules-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 id="modules-heading" className="text-sm font-semibold text-slate-900">
            Marketing Workspace Modules
          </h3>
          <button
            type="button"
            onClick={() => onNavigate("insights")}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 hover:text-teal-800 whitespace-nowrap"
          >
            <Lightbulb className="h-3.5 w-3.5" />
            <span>{insights ? "Review AI Insights" : "Analyze Campaign Results"}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {workflowCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-teal-300"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-500">
                      {card.status}
                    </span>
                    <Icon className="h-4 w-4 text-teal-600" />
                  </div>
                  <h4 className="mt-3 text-base font-semibold text-slate-900">
                    {card.title}
                  </h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {card.description}
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => onNavigate(card.id)}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 hover:text-teal-800 transition-colors"
                  >
                    <span>{card.actionLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
