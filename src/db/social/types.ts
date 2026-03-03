import type { CompetitorSnapshot } from "@/src/db/constants/competitors";

export type SocialPostMetrics = {
  likes: number;
  shares: number;
  comments: number;
};

export type SocialPost = {
  id: number;
  platform: string;
  post_id: string;
  url: string;
  content: string;
  author: string | null;
  published_at: string;
  scraped_at: string;
  metrics: SocialPostMetrics;
  created_at: string;
  updated_at: string;
};

export type SocialComment = {
  id: number;
  post_id: number;
  sentiment: string;
  score: number;
  comment: string;
};

export type SocialAnalysisEntry = {
  id: number;
  post_id: number;
  ai_analysis: {
    cat: string;
    brief: string;
    risks: string[];
    score: number;
    strategy: string;
    community: string;
  };
  analyzed_at: string;
  expires_at: string;
  created_at: string;
};

export type InsightsPanelKey =
  | "overview"
  | "content"
  | "conversation"
  | "competitors"
  | "alerts";

export type InsightsKpi = {
  label: string;
  value: string;
  delta: string;
  note: string;
};

export type InsightsNavCard = {
  key: InsightsPanelKey;
  title: string;
  detail: string;
  tag: string;
};

export type InsightsActionItem = {
  title: string;
  detail: string;
  priority: string;
};

export type InsightsOverviewStat = {
  label: string;
  value: string;
};

export type InsightsTopic = {
  label: string;
  value: string;
};

export type InsightsTopPost = {
  title: string;
  meta: string;
  metric: string;
};

export type InsightsContentKpi = {
  label: string;
  value: string;
};

export type InsightsContentRow = {
  title: string;
  format: string;
  date: string;
  metric: string;
  sentiment: string;
  topic: string;
};

export type InsightsConversationKpi = {
  label: string;
  value: string;
};

export type InsightsFaqItem = {
  q: string;
  count: string;
};

export type InsightsCompetitorRow = {
  name: string;
  followers: string;
  growth: string;
  interactions: string;
  er: string;
  sentiment: string;
  topic: string;
};

export type InsightsAlertTimelineItem = {
  date: string;
  detail: string;
  severity: string;
};

export type InsightsSnapshot = {
  kpis: InsightsKpi[];
  navCards: InsightsNavCard[];
  actionSummary: string[];
  actionItems: InsightsActionItem[];
  overviewStats: InsightsOverviewStat[];
  topics: InsightsTopic[];
  topPosts: InsightsTopPost[];
  contentKpis: InsightsContentKpi[];
  contentRows: InsightsContentRow[];
  conversationKpis: InsightsConversationKpi[];
  sentimentByTopic: InsightsTopic[];
  faqItems: InsightsFaqItem[];
  commentSamples: string[];
  competitors: InsightsCompetitorRow[];
  competitorInsights: string[];
  alertTimeline: InsightsAlertTimelineItem[];
  triggerPosts: string[];
  keywordChips: string[];
  alertRecommendations: string[];
};

export type SocialDataset = {
  posts: SocialPost[];
  comments: SocialComment[];
  analysis: SocialAnalysisEntry[];
  competitorSnapshots: CompetitorSnapshot[];
  insights: InsightsSnapshot;
  updatedAt: string;
};
