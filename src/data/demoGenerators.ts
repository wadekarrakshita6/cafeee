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

function cleanTag(text: string): string {
  return text.replace(/[^a-zA-Z0-9]/g, "");
}

export function getDefaultCustomerSegments(
  business: BusinessProfile,
  product: ProductItem,
  source: "demo" | "fallback" = "fallback"
): CustomerSegmentsResult {
  const bizName = business.name || "your business";
  const location = business.location || "Local Neighborhood";
  const productName = product.name || "Featured Offering";

  const segments: CustomerSegmentItem[] = [
    {
      segmentName: "Neighborhood Regulars & Local Explorers",
      ageGroup: "25–42",
      estimatedSharePercent: 38,
      locations: [location, "Within 3 miles of storefront", "Walkable residential blocks"],
      interests: ["Supporting local shops", "Weekend treats", "Quality craftsmanship"],
      buyingMotivation: `Convenient nearby discovery of ${productName} from a trusted neighborhood spot like ${bizName}.`,
      bestChannel: "Instagram Reels & Stories + Google Business Profile",
      messagingAngle: `Fresh from ${location}: highlight the craft and convenience of ${productName}.`,
    },
    {
      segmentName: "Busy Remote Professionals & Commuters",
      ageGroup: "27–45",
      estimatedSharePercent: 26,
      locations: ["Home offices nearby", "Transit corridors", "Local coworking hubs"],
      interests: ["Time-saving bundles", "Daily rituals", "Pre-order pickup"],
      buyingMotivation: "Reliable quality and quick pickup or delivery during a packed workday.",
      bestChannel: "Google Local Search & Email Quick-Order Alerts",
      messagingAngle: `Upgrade your weekday routine with ${productName}—ready when you are.`,
    },
    {
      segmentName: "Weekend Households & Gifters",
      ageGroup: "30–55",
      estimatedSharePercent: 22,
      locations: [location, "Surrounding family neighborhoods", "Weekend market areas"],
      interests: ["Family gatherings", "Hosting friends", "Thoughtful local gifts"],
      buyingMotivation: "Sharing memorable experiences and curated value bundles with family or hosts.",
      bestChannel: "Facebook Local Community Groups & Instagram Carousel",
      messagingAngle: `Make weekend hosting effortless with ${productName} from ${bizName}.`,
    },
    {
      segmentName: "First-Time Local Offer Seekers",
      ageGroup: "21–35",
      estimatedSharePercent: 14,
      locations: ["Nearby campuses & apartments", "Surrounding zip codes"],
      interests: ["New openings & specials", "Bundle savings", "Local food & shop guides"],
      buyingMotivation: "Low-friction introductory pricing or value-added first-visit perks.",
      bestChannel: "Short-Form Video & Neighborhood Deal Posts",
      messagingAngle: `Discover ${bizName} for the first time with a smart starter offer on ${productName}.`,
    },
  ];

  return {
    disclaimer:
      source === "demo"
        ? "Demo Mode Sample: Estimated customer segments generated locally without calling the Gemini API."
        : "Default Fallback Segments: Estimated audience groups shown locally while live AI is unavailable.",
    segments,
    source,
    generatedAt: new Date().toISOString(),
  };
}

export function generateDemoMarketingContent(
  business: BusinessProfile,
  product: ProductItem,
  tone: string,
  extraNote?: string
): GeneratedContentResult {
  const bizName = business.name || "Our Shop";
  const location = business.location || "our neighborhood";
  const prodName = product.name || "our featured item";
  const priceTag = `${product.currency || "$"}${Number(product.price || 0).toFixed(2)}`;
  const noteLine = extraNote ? `\n\nSpecial note: ${extraNote}` : "";
  const cityTag = cleanTag(location.split(",")[0] || "Local") || "Local";
  const bizTag = cleanTag(bizName) || "SmallBusiness";

  return {
    source: "demo",
    generatedAt: new Date().toISOString(),
    instagramCaptions: [
      {
        angle: `Storytelling (${tone})`,
        caption: `Crafted right here in ${location} — meet ${prodName} from ${bizName}. ${product.description || "Made in small batches for neighbors who care about quality."}${noteLine}`,
        callToAction: `Stop by ${bizName} today or message us to reserve yours (${priceTag}).`,
      },
      {
        angle: "Value & Everyday Treat",
        caption: `Looking for a reliable favorite in ${location}? ${prodName} delivers standout quality at ${priceTag}, made fresh by the ${bizName} team.${noteLine}`,
        callToAction: "Tap the link in bio or visit us in person this week.",
      },
      {
        angle: "Local Urgency Callout",
        caption: `Small-batch alert for ${location}! Today's lineup of ${prodName} (${priceTag}) is ready at ${bizName}. Tag a friend who needs this on their radar.${noteLine}`,
        callToAction: "Order ahead or drop in before today's batch sells out.",
      },
    ],
    facebookPosts: [
      {
        headline: `Fresh in ${location}: ${prodName} at ${bizName}`,
        body: `Neighbors in ${location} — we've put together ${prodName} (${priceTag}) with your week in mind. ${product.description || "Stop by and experience what makes our local business different."}${noteLine}`,
        callToAction: `Visit ${bizName} or message our page to hold your order.`,
      },
      {
        headline: `Why ${location} Locals Keep Coming Back for ${prodName}`,
        body: `Whether you're treating yourself or picking up something special to share, ${prodName} is one of our proudest offerings at ${bizName}. Available now for ${priceTag}.`,
        callToAction: "Check our hours on Google Maps or send us a quick message today.",
      },
    ],
    marketingSlogans: [
      `${bizName}: Made for ${location}, crafted for today.`,
      `Discover ${prodName} — local quality you can taste and trust.`,
      `Small-batch care in the heart of ${location}.`,
      `Your neighborhood favorite for ${product.category || business.category}.`,
      `Bring home ${prodName} from ${bizName} — ${priceTag} well spent.`,
    ],
    hashtags: [
      `#${bizTag}`,
      `#${cityTag}Local`,
      `#ShopLocal${cityTag}`,
      `#SupportSmallBusiness`,
      `#${cleanTag(business.category) || "LocalBusiness"}`,
      `#${cleanTag(prodName).slice(0, 20) || "FeaturedProduct"}`,
      "#NeighborhoodFavorite",
      "#SmallBatchQuality",
      "#CommunityFirst",
      "#LocalMakers",
      "#WeekendPick",
      "#IndependentBusiness",
    ],
    productAds: [
      {
        platform: "Meta / Instagram Local Reach Ad",
        headline: `${prodName} — ${priceTag} in ${location}`,
        primaryText: `Skip the generic chains. Try ${prodName} from ${bizName} right in ${location}. ${product.description || "Crafted locally for neighbors who love quality."}`,
        description: `Visit ${bizName} today or reserve yours online.`,
      },
      {
        platform: "Google Local Search Ad",
        headline: `${bizName} | ${prodName} (${priceTag})`,
        primaryText: `Top-rated ${business.category.toLowerCase()} in ${location}. Pickup, local favorites, and friendly service ready today.`,
        description: `Get directions or contact ${bizName} now.`,
      },
    ],
  };
}

export function generateDemoCampaignPlan(
  business: BusinessProfile,
  product: ProductItem,
  goal: string,
  budgetLevel: string
): CampaignPlanItem[] {
  const bizName = business.name || "Your Business";
  const location = business.location || "your local area";
  const prodName = product.name || "your featured product";
  const priceTag = `${product.currency || "$"}${Number(product.price || 0).toFixed(2)}`;

  return [
    {
      name: `[Demo] ${location} Neighborhood Spotlight`,
      objective: goal,
      platform: "Instagram Reels + Local Stories",
      duration: "2 Weeks",
      budgetGuidance: budgetLevel,
      suggestedStrategy: `Showcase behind-the-scenes preparation of ${prodName} (${priceTag}) at ${bizName}, pairing 15-second vertical clips with a 3-mile radius geo-tag around ${location}.`,
      weeklyMilestones: [
        "Week 1: Film 3 short clips showing product details and happy customer reactions.",
        "Week 1: Post daily Stories with a simple poll or pre-order sticker.",
        "Week 2: Boost the top-performing Reel locally and add a clear pickup CTA.",
      ],
      expectedOutcome: "Higher local profile visits and direct DM inquiries for orders.",
    },
    {
      name: `[Demo] Google Maps & Walk-In Booster`,
      objective: "Capture high-intent nearby searches",
      platform: "Google Business Profile + Local Search",
      duration: "4 Weeks",
      budgetGuidance: budgetLevel,
      suggestedStrategy: `Refresh ${bizName}'s Google Business Profile photos, feature ${prodName} as a weekly Offer post, and invite satisfied regulars to leave a quick review mentioning ${location}.`,
      weeklyMilestones: [
        "Week 1: Upload 5 bright photos of your storefront and featured product.",
        "Week 2: Publish a Google Update highlighting price and availability.",
        "Week 3–4: Share a QR review card at checkout to lift local map ranking.",
      ],
      expectedOutcome: "Increased direction taps, website clicks, and new walk-in traffic.",
    },
    {
      name: `[Demo] Community VIP & Repeat Buyer Push`,
      objective: "Turn first-time buyers into repeat customers",
      platform: "Facebook Local Groups + Email / SMS List",
      duration: "3 Weeks",
      budgetGuidance: budgetLevel,
      suggestedStrategy: `Invite buyers of ${prodName} to join ${bizName}'s neighborhood list for early access to limited batches and mid-week perks.`,
      weeklyMilestones: [
        "Week 1: Place a small sign-up link at the counter and in your bio.",
        "Week 2: Send one helpful mid-week update featuring a bundle perk.",
        "Week 3: Measure coupon redemptions and highlight top customer feedback.",
      ],
      expectedOutcome: "Stronger repeat purchase frequency during quieter weekdays.",
    },
  ];
}

export function generateDemoOfferRecommendations(
  business: BusinessProfile,
  product: ProductItem,
  objective: string
): OfferRecommendationItem[] {
  const cur = product.currency || "$";
  const basePrice = Math.max(1, Number(product.price || 20));
  const twoPackPrice = (basePrice * 1.85).toFixed(2);
  const introPrice = (basePrice * 0.9).toFixed(2);
  const addOnPrice = (basePrice + Math.max(3, basePrice * 0.25)).toFixed(2);
  const prodName = product.name || "Featured Product";
  const bizName = business.name || "Your Business";

  return [
    {
      offerTitle: `[Demo] Buy Two ${prodName} Share Bundle`,
      offerType: "Bundle Offer",
      promoPriceDisplay: `${cur}${twoPackPrice} for 2 (vs ${cur}${(basePrice * 2).toFixed(2)})`,
      discountSummary: `Save ~7.5% when purchasing two units together—aligned with "${objective}".`,
      marginProtectionNote:
        "Increases total ticket size without cutting single-item margin deeply.",
      howToPromote: `Feature as a weekend sharing bundle on Instagram Stories and at ${bizName}'s counter.`,
      urgencyHook: "Available Friday–Sunday while daily stock lasts.",
    },
    {
      offerTitle: "[Demo] First-Time Neighbor Welcome Perk",
      offerType: "Introductory Discount",
      promoPriceDisplay: `${cur}${introPrice} (10% off first order)`,
      discountSummary: `Gentle 10% welcome incentive on ${prodName} for new local customers.`,
      marginProtectionNote:
        "Capped to first purchase only; pairs well with email/SMS opt-in for repeat visits.",
      howToPromote: "Share in local neighborhood Facebook groups and Google Business Profile.",
      urgencyHook: "Redeemable this month for new local visitors.",
    },
    {
      offerTitle: "[Demo] Mid-Week Companion Add-On",
      offerType: "Value-Add Upsell",
      promoPriceDisplay: `${cur}${addOnPrice} Complete Pair`,
      discountSummary: `Pair ${prodName} with a high-margin complementary item for one simple flat price.`,
      marginProtectionNote:
        "Protects full price on your hero product while boosting overall order profit.",
      howToPromote: "Promote Tuesday–Thursday to lift slower mid-week foot traffic.",
      urgencyHook: "Tuesday–Thursday special only.",
    },
    {
      offerTitle: "[Demo] 5-Visit Regulars Loyalty Reward",
      offerType: "Loyalty Perk",
      promoPriceDisplay: `5th ${prodName} 25% off (${cur}${(basePrice * 0.75).toFixed(2)})`,
      discountSummary: "Rewards consistent repeat customers with a meaningful 5th-visit perk.",
      marginProtectionNote:
        "Effective discount across 5 full-margin visits is just 5%, driving strong retention.",
      howToPromote: "Include a simple punch card or receipt note with every purchase.",
      urgencyHook: "Start collecting stamps on your very next visit.",
    },
  ];
}

export function generateDemoInsights(
  business: BusinessProfile,
  product: ProductItem,
  metrics: AnalyticsPeriodData
): AiInsightsResult {
  const bizName = business.name || "Your business";
  const prodName = product.name || "your featured offering";
  const sortedChannels = [...(metrics.channelBreakdown || [])].sort(
    (a, b) => b.conversionRate - a.conversionRate
  );
  const topChannel = sortedChannels[0]?.channel || "Instagram & Google Local";
  const lowestChannel =
    sortedChannels[sortedChannels.length - 1]?.channel || "Facebook Local Groups";

  return {
    source: "demo",
    generatedAt: new Date().toISOString(),
    executiveSummary: `[Demo Analysis] Over the ${metrics.periodLabel.toLowerCase()}, ${bizName} reached ${metrics.reach.toLocaleString()} people with a ${metrics.engagementRate.toFixed(1)}% engagement rate, ${metrics.clicks.toLocaleString()} clicks, and a ${metrics.conversionRate.toFixed(1)}% conversion rate. Your local interest is healthy, and sharpening calls-to-action on ${prodName} can turn more clicks into orders.`,
    topWorkingArea: `${topChannel} is delivering your strongest conversion efficiency (${sortedChannels[0]?.conversionRate.toFixed(1) || "4.5"}%), showing high buyer intent when people find you directly.`,
    biggestOpportunity: `${lowestChannel} has lower conversion efficiency relative to reach. Tightening the offer hook and linking directly to a clear pickup/order step can recover missed clicks.`,
    recommendations: [
      {
        area: "Call-to-Action Clarity",
        priority: "High",
        observation: `Your ${metrics.clicks.toLocaleString()} clicks show strong curiosity, but ${metrics.conversionRate.toFixed(1)}% conversion leaves room to simplify booking or ordering.`,
        actionStep: `Pin a single clear "Order / Visit Today" step with price (${product.currency}${Number(product.price || 0).toFixed(2)}) on every ${prodName} post.`,
        expectedImpact: "+0.6% to +1.0% conversion rate lift",
      },
      {
        area: "Channel Budget Focus",
        priority: "High",
        observation: `${topChannel} outperforms lower-converting channels on conversion rate.`,
        actionStep: `Shift 20% more creative effort toward ${topChannel} using short customer-proof clips.`,
        expectedImpact: "More qualified clicks per campaign",
      },
      {
        area: "Mid-Week Bundle Hook",
        priority: "Medium",
        observation: "Engagement peaks late week while early-week reach trails.",
        actionStep: "Schedule a Tuesday/Wednesday bundle reminder for regulars.",
        expectedImpact: "Smoother weekday traffic",
      },
      {
        area: "Local Social Proof",
        priority: "Medium",
        observation: "Neighborhood shoppers respond strongly to peer recommendations.",
        actionStep: "Feature 1 customer quote or review photo every Friday.",
        expectedImpact: "Higher click-through confidence",
      },
    ],
    nextWeekChecklist: [
      `Update your bio & Google Business Profile link to highlight ${prodName}.`,
      `Publish 2 short local posts on ${topChannel} with clear pricing and pickup hours.`,
      "Test one time-boxed bundle offer from the Offer Advisor tab.",
      "Reply to every comment and message within 2 hours to capture warm leads.",
    ],
  };
}
