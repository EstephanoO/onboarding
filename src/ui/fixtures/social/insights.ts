import {
  insightsActionItems,
  insightsActionSummary,
  insightsAlertRecommendations,
  insightsAlertTimeline,
  insightsCommentSamples,
  insightsCompetitorInsights,
  insightsCompetitors,
  insightsContentKpis,
  insightsContentRows,
  insightsConversationKpis,
  insightsFaqItems,
  insightsKeywordChips,
  insightsKpis,
  insightsNavCards,
  insightsOverviewStats,
  insightsSentimentByTopic,
  insightsTopics,
  insightsTopPosts,
  insightsTriggerPosts,
} from "@/src/ui/fixtures/insights";
import type { InsightsPanelKey, InsightsSnapshot } from "@/src/db/social/types";

export const insightsSeed: InsightsSnapshot = {
  kpis: [...insightsKpis],
  navCards: [...insightsNavCards],
  actionSummary: [...insightsActionSummary],
  actionItems: [...insightsActionItems],
  overviewStats: [...insightsOverviewStats],
  topics: [...insightsTopics],
  topPosts: [...insightsTopPosts],
  contentKpis: [...insightsContentKpis],
  contentRows: [...insightsContentRows],
  conversationKpis: [...insightsConversationKpis],
  sentimentByTopic: [...insightsSentimentByTopic],
  faqItems: [...insightsFaqItems],
  commentSamples: [...insightsCommentSamples],
  competitors: [...insightsCompetitors],
  competitorInsights: [...insightsCompetitorInsights],
  alertTimeline: [...insightsAlertTimeline],
  triggerPosts: [...insightsTriggerPosts],
  keywordChips: [...insightsKeywordChips],
  alertRecommendations: [...insightsAlertRecommendations],
};

export const insightsPanelKeys = new Set<InsightsPanelKey>(
  insightsSeed.navCards.map((card) => card.key),
);
