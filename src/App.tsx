import { useEffect, useState } from "react";
import {
  BarChart3,
  Building2,
  LayoutDashboard,
  Lightbulb,
  Megaphone,
  Menu,
  Package,
  Sparkles,
  Tag,
  Users,
  X,
} from "lucide-react";
import type {
  AiInsightsResult,
  BusinessProfile,
  CampaignPlanItem,
  ContentSource,
  CustomerSegmentsResult,
  GeneratedContentResult,
  ModuleId,
  OfferRecommendationItem,
  ProductItem,
} from "./types";
import { DEFAULT_BUSINESS, DEFAULT_PRODUCTS } from "./data/defaults";
import { OverviewModule } from "./components/OverviewModule";
import { BusinessProfileModule } from "./components/BusinessProfileModule";
import { ProductModule } from "./components/ProductModule";
import { ContentGeneratorModule } from "./components/ContentGeneratorModule";
import { CampaignPlannerModule } from "./components/CampaignPlannerModule";
import { CustomerSegmentationModule } from "./components/CustomerSegmentationModule";
import { OfferRecommendationModule } from "./components/OfferRecommendationModule";
import { AnalyticsModule } from "./components/AnalyticsModule";
import { AiInsightsModule } from "./components/AiInsightsModule";

const STORAGE_KEYS = {
  business: "marketmate_business_profile_v1",
  products: "marketmate_products_v1",
  selectedProduct: "marketmate_selected_product_v1",
  content: "marketmate_generated_content_v1",
  campaigns: "marketmate_campaigns_v1",
  campaignsSource: "marketmate_campaigns_source_v1",
  segments: "marketmate_segments_v1",
  offers: "marketmate_offers_v1",
  offersSource: "marketmate_offers_source_v1",
  insights: "marketmate_insights_v1",
  checklist: "marketmate_insights_checklist_v1",
  demoMode: "marketmate_demo_mode_v1",
};

function readStorage<T>(
  key: string,
  fallback: T,
  isValid?: (val: unknown) => val is T
): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as unknown;
    if (isValid && !isValid(parsed)) {
      return fallback;
    }
    return parsed as T;
  } catch {
    return fallback;
  }
}

function isObjectRecord(val: unknown): val is Record<string, unknown> {
  return Boolean(val) && typeof val === "object" && !Array.isArray(val);
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

interface NavItem {
  id: ModuleId;
  label: string;
  section: "Workspace" | "AI Tools" | "Performance";
  icon: typeof LayoutDashboard;
}

const NAV_ITEMS: NavItem[] = [
  { id: "overview", label: "Dashboard Overview", section: "Workspace", icon: LayoutDashboard },
  { id: "business", label: "Business Profile", section: "Workspace", icon: Building2 },
  { id: "products", label: "Product Information", section: "Workspace", icon: Package },
  { id: "content", label: "AI Content Generator", section: "AI Tools", icon: Sparkles },
  { id: "campaigns", label: "Campaign Planner", section: "AI Tools", icon: Megaphone },
  { id: "segments", label: "Customer Segments", section: "AI Tools", icon: Users },
  { id: "offers", label: "Offer Advisor", section: "AI Tools", icon: Tag },
  { id: "analytics", label: "Analytics Dashboard", section: "Performance", icon: BarChart3 },
  { id: "insights", label: "AI Improvements", section: "Performance", icon: Lightbulb },
];

export default function App() {
  const [activeModule, setActiveModule] = useState<ModuleId>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [demoMode, setDemoMode] = useState<boolean>(() =>
    readStorage(STORAGE_KEYS.demoMode, false, (v): v is boolean => typeof v === "boolean")
  );

  const [business, setBusiness] = useState<BusinessProfile>(() =>
    readStorage(STORAGE_KEYS.business, DEFAULT_BUSINESS, (v): v is BusinessProfile =>
      isObjectRecord(v) && typeof v.name === "string"
    )
  );
  const [products, setProducts] = useState<ProductItem[]>(() =>
    readStorage(STORAGE_KEYS.products, DEFAULT_PRODUCTS, (v): v is ProductItem[] =>
      Array.isArray(v) &&
      v.every(
        (item) =>
          isObjectRecord(item) &&
          typeof item.id === "string" &&
          typeof item.name === "string" &&
          typeof item.price === "number"
      )
    )
  );
  const [selectedProductId, setSelectedProductId] = useState<string>(() =>
    readStorage(
      STORAGE_KEYS.selectedProduct,
      DEFAULT_PRODUCTS[0]?.id || "",
      (v): v is string => typeof v === "string"
    )
  );

  const [generatedContent, setGeneratedContent] =
    useState<GeneratedContentResult | null>(() =>
      readStorage(
        STORAGE_KEYS.content,
        null,
        (v): v is GeneratedContentResult =>
          isObjectRecord(v) &&
          Array.isArray(v.instagramCaptions) &&
          Array.isArray(v.facebookPosts) &&
          Array.isArray(v.marketingSlogans) &&
          Array.isArray(v.hashtags) &&
          Array.isArray(v.productAds)
      )
    );
  const [campaigns, setCampaigns] = useState<CampaignPlanItem[]>(() =>
    readStorage(STORAGE_KEYS.campaigns, [], (v): v is CampaignPlanItem[] =>
      Array.isArray(v)
    )
  );
  const [campaignsSource, setCampaignsSource] = useState<ContentSource | undefined>(() =>
    readStorage(
      STORAGE_KEYS.campaignsSource,
      undefined,
      (v): v is ContentSource => v === "ai" || v === "demo" || v === "fallback"
    )
  );
  const [segmentsData, setSegmentsData] = useState<CustomerSegmentsResult | null>(() =>
    readStorage(
      STORAGE_KEYS.segments,
      null,
      (v): v is CustomerSegmentsResult =>
        isObjectRecord(v) && Array.isArray(v.segments) && v.segments.length > 0
    )
  );
  const [offers, setOffers] = useState<OfferRecommendationItem[]>(() =>
    readStorage(STORAGE_KEYS.offers, [], (v): v is OfferRecommendationItem[] =>
      Array.isArray(v)
    )
  );
  const [offersSource, setOffersSource] = useState<ContentSource | undefined>(() =>
    readStorage(
      STORAGE_KEYS.offersSource,
      undefined,
      (v): v is ContentSource => v === "ai" || v === "demo" || v === "fallback"
    )
  );
  const [analyticsPeriod, setAnalyticsPeriod] = useState<"7d" | "30d" | "90d">("30d");
  const [insights, setInsights] = useState<AiInsightsResult | null>(() =>
    readStorage(
      STORAGE_KEYS.insights,
      null,
      (v): v is AiInsightsResult =>
        isObjectRecord(v) &&
        Array.isArray(v.recommendations) &&
        Array.isArray(v.nextWeekChecklist)
    )
  );
  const [completedChecklist, setCompletedChecklist] = useState<
    Record<number, boolean>
  >(() =>
    readStorage(STORAGE_KEYS.checklist, {}, (v): v is Record<number, boolean> =>
      isObjectRecord(v)
    )
  );

  useEffect(() => {
    writeStorage(STORAGE_KEYS.demoMode, demoMode);
  }, [demoMode]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.business, business);
  }, [business]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.products, products);
  }, [products]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.selectedProduct, selectedProductId);
  }, [selectedProductId]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.content, generatedContent);
  }, [generatedContent]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.campaigns, campaigns);
  }, [campaigns]);

  useEffect(() => {
    if (campaignsSource) writeStorage(STORAGE_KEYS.campaignsSource, campaignsSource);
  }, [campaignsSource]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.segments, segmentsData);
  }, [segmentsData]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.offers, offers);
  }, [offers]);

  useEffect(() => {
    if (offersSource) writeStorage(STORAGE_KEYS.offersSource, offersSource);
  }, [offersSource]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.insights, insights);
  }, [insights]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.checklist, completedChecklist);
  }, [completedChecklist]);

  function navigateTo(id: ModuleId) {
    setActiveModule(id);
    setMobileMenuOpen(false);
  }

  function handleSaveCampaigns(items: CampaignPlanItem[], source?: ContentSource) {
    setCampaigns(items);
    if (source) setCampaignsSource(source);
  }

  function handleSaveOffers(items: OfferRecommendationItem[], source?: ContentSource) {
    setOffers(items);
    if (source) setOffersSource(source);
  }

  function handleSaveInsights(res: AiInsightsResult) {
    setInsights(res);
    setCompletedChecklist({});
  }

  function handleToggleChecklistItem(idx: number) {
    setCompletedChecklist((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  }

  const currentNav = NAV_ITEMS.find((n) => n.id === activeModule) || NAV_ITEMS[0];
  const sections: ("Workspace" | "AI Tools" | "Performance")[] = [
    "Workspace",
    "AI Tools",
    "Performance",
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
          <button
            type="button"
            onClick={() => navigateTo("overview")}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 32 32"
              className="h-7 w-7 shrink-0"
              fill="none"
            >
              <rect width="32" height="32" rx="8" fill="#0D9488" />
              <path
                d="M9 21V11L14.5 17L20 11V21"
                stroke="#FFFFFF"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M23 11V21"
                stroke="#6EE7B7"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
            <span className="font-display text-base font-bold tracking-tight text-slate-900">
              MarketMate AI
            </span>
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close menu"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Switch: Live Gemini AI vs Demo Mode */}
        <div className="border-b border-slate-100 px-4 py-3">
          <div className="text-xs font-medium text-slate-500">Generation Mode</div>
          <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setDemoMode(false)}
              className={`rounded-md px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                !demoMode
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Live Gemini
            </button>
            <button
              type="button"
              onClick={() => setDemoMode(true)}
              className={`rounded-md px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                demoMode
                  ? "bg-teal-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Demo Mode
            </button>
          </div>
          <p className="mt-1.5 text-[11px] leading-snug text-slate-500">
            {demoMode
              ? "Offline sample mode: generates tailored copy without API calls."
              : "Connected to Gemini API on your backend."}
          </p>
        </div>

        <nav aria-label="Primary navigation" className="space-y-6 px-3 py-4">
          {sections.map((section) => (
            <div key={section}>
              <div className="px-3 text-xs font-medium text-slate-400">
                {section}
              </div>
              <ul className="mt-1.5 space-y-1">
                {NAV_ITEMS.filter((item) => item.section === section).map((item) => {
                  const Icon = item.icon;
                  const active = activeModule === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => navigateTo(item.id)}
                        className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                          active
                            ? "bg-teal-50 text-teal-800"
                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            active ? "text-teal-600" : "text-slate-400"
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      {/* Active Business Footer Summary */}
      <div className="border-t border-slate-200 p-4">
        <button
          type="button"
          onClick={() => navigateTo("business")}
          className="w-full rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-left transition-colors hover:border-teal-300"
        >
          <div className="text-xs text-slate-500">Active Business</div>
          <div className="mt-0.5 truncate text-sm font-semibold text-slate-900">
            {business.name || "Set up Business"}
          </div>
          <div className="truncate text-xs text-slate-500">
            {business.category}
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-900 lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">
          {sidebarContent}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/30"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-50 w-72 max-w-[85vw] overflow-y-auto border-r border-slate-200 bg-white shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar Contract: Breadcrumb on left, 1 primary action on right */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden shrink-0"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-400 whitespace-nowrap">
                MarketMate AI
              </span>
              <span className="hidden sm:inline text-slate-300">/</span>
              <span className="truncate font-semibold text-slate-900">
                {currentNav.label}
              </span>
              {demoMode && (
                <>
                  <span className="text-slate-300">/</span>
                  <span className="text-xs font-medium text-teal-700 whitespace-nowrap">
                    Demo Mode
                  </span>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigateTo("content")}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-teal-700 transition-colors whitespace-nowrap shrink-0"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Generate Copy</span>
          </button>
        </header>

        {/* Viewport Container */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-8 sm:py-8">
          {activeModule === "overview" && (
            <OverviewModule
              business={business}
              products={products}
              generatedContent={generatedContent}
              campaigns={campaigns}
              insights={insights}
              onNavigate={navigateTo}
            />
          )}

          {activeModule === "business" && (
            <BusinessProfileModule business={business} onSave={setBusiness} />
          )}

          {activeModule === "products" && (
            <ProductModule
              products={products}
              selectedProductId={selectedProductId}
              onSelectProduct={setSelectedProductId}
              onSaveProducts={setProducts}
            />
          )}

          {activeModule === "content" && (
            <ContentGeneratorModule
              business={business}
              products={products}
              selectedProductId={selectedProductId}
              onSelectProduct={setSelectedProductId}
              onGoToProducts={() => navigateTo("products")}
              content={generatedContent}
              onSaveContent={setGeneratedContent}
              demoMode={demoMode}
              onEnableDemoMode={() => setDemoMode(true)}
            />
          )}

          {activeModule === "campaigns" && (
            <CampaignPlannerModule
              business={business}
              products={products}
              selectedProductId={selectedProductId}
              onSelectProduct={setSelectedProductId}
              onGoToProducts={() => navigateTo("products")}
              campaigns={campaigns}
              onSaveCampaigns={handleSaveCampaigns}
              campaignsSource={campaignsSource}
              demoMode={demoMode}
              onEnableDemoMode={() => setDemoMode(true)}
            />
          )}

          {activeModule === "segments" && (
            <CustomerSegmentationModule
              business={business}
              products={products}
              selectedProductId={selectedProductId}
              onSelectProduct={setSelectedProductId}
              onGoToProducts={() => navigateTo("products")}
              segmentsData={segmentsData}
              onSaveSegments={setSegmentsData}
              demoMode={demoMode}
              onEnableDemoMode={() => setDemoMode(true)}
            />
          )}

          {activeModule === "offers" && (
            <OfferRecommendationModule
              business={business}
              products={products}
              selectedProductId={selectedProductId}
              onSelectProduct={setSelectedProductId}
              onGoToProducts={() => navigateTo("products")}
              offers={offers}
              onSaveOffers={handleSaveOffers}
              offersSource={offersSource}
              demoMode={demoMode}
              onEnableDemoMode={() => setDemoMode(true)}
            />
          )}

          {activeModule === "analytics" && (
            <AnalyticsModule
              period={analyticsPeriod}
              onChangePeriod={setAnalyticsPeriod}
              onGoToInsights={() => navigateTo("insights")}
            />
          )}

          {activeModule === "insights" && (
            <AiInsightsModule
              business={business}
              products={products}
              selectedProductId={selectedProductId}
              period={analyticsPeriod}
              onChangePeriod={setAnalyticsPeriod}
              insights={insights}
              onSaveInsights={handleSaveInsights}
              completedChecklist={completedChecklist}
              onToggleChecklistItem={handleToggleChecklistItem}
              demoMode={demoMode}
              onEnableDemoMode={() => setDemoMode(true)}
            />
          )}
        </main>
      </div>
    </div>
  );
}
