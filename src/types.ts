export type ModuleId =
  | "overview"
  | "business"
  | "products"
  | "content"
  | "campaigns"
  | "segments"
  | "offers"
  | "analytics"
  | "insights";

export interface BusinessProfile {
  name: string;
  category: string;
  location: string;
  description: string;
  contact: string;
  targetAudience: string;
  updatedAt: string;
}

export interface ProductItem {
  id: string;
  name: string;
  price: number;
  currency: string;
  category: string;
  description: string;
  createdAt: string;
}

export type ContentSource = "ai" | "demo" | "fallback";

export interface GeneratedContentResult {
  instagramCaptions: {
    angle: string;
    caption: string;
    callToAction: string;
  }[];
  facebookPosts: {
    headline: string;
    body: string;
    callToAction: string;
  }[];
  marketingSlogans: string[];
  hashtags: string[];
  productAds: {
    platform: string;
    headline: string;
    primaryText: string;
    description: string;
  }[];
  generatedAt?: string;
  source?: ContentSource;
}

export interface CampaignPlanItem {
  name: string;
  objective: string;
  platform: string;
  duration: string;
  budgetGuidance: string;
  suggestedStrategy: string;
  weeklyMilestones: string[];
  expectedOutcome: string;
}

export interface CustomerSegmentItem {
  segmentName: string;
  ageGroup: string;
  estimatedSharePercent: number;
  locations: string[];
  interests: string[];
  buyingMotivation: string;
  bestChannel: string;
  messagingAngle: string;
}

export interface CustomerSegmentsResult {
  disclaimer: string;
  segments: CustomerSegmentItem[];
  source?: ContentSource;
  generatedAt?: string;
}

export interface OfferRecommendationItem {
  offerTitle: string;
  offerType: string;
  promoPriceDisplay: string;
  discountSummary: string;
  marginProtectionNote: string;
  howToPromote: string;
  urgencyHook: string;
}

export interface AnalyticsPeriodData {
  periodLabel: string;
  reach: number;
  engagementRate: number;
  clicks: number;
  conversionRate: number;
  dailyTrend: {
    day: string;
    reach: number;
    clicks: number;
    conversions: number;
  }[];
  channelBreakdown: {
    channel: string;
    reach: number;
    engagementRate: number;
    clicks: number;
    conversionRate: number;
  }[];
  campaigns: {
    name: string;
    channel: string;
    status: "Active" | "Completed" | "Paused";
    reach: number;
    engagementRate: number;
    clicks: number;
    conversionRate: number;
  }[];
}

export interface AiInsightsResult {
  executiveSummary: string;
  topWorkingArea: string;
  biggestOpportunity: string;
  recommendations: {
    area: string;
    priority: string;
    observation: string;
    actionStep: string;
    expectedImpact: string;
  }[];
  nextWeekChecklist: string[];
  generatedAt?: string;
  source?: ContentSource;
}
