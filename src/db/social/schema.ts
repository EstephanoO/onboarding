import { z } from "zod";

export const socialPostMetricsSchema = z.object({
  likes: z.number(),
  shares: z.number(),
  comments: z.number(),
});

export const socialPostSchema = z.object({
  id: z.number(),
  platform: z.string(),
  post_id: z.string(),
  url: z.string(),
  content: z.string(),
  author: z.string().nullable(),
  published_at: z.string(),
  scraped_at: z.string(),
  metrics: socialPostMetricsSchema,
  created_at: z.string(),
  updated_at: z.string(),
});

export const socialCommentSchema = z.object({
  id: z.number(),
  post_id: z.number(),
  sentiment: z.string(),
  score: z.number(),
  comment: z.string(),
});

export const socialAnalysisSchema = z.object({
  id: z.number(),
  post_id: z.number(),
  ai_analysis: z.object({
    cat: z.string(),
    brief: z.string(),
    risks: z.array(z.string()),
    score: z.number(),
    strategy: z.string(),
    community: z.string(),
  }),
  analyzed_at: z.string(),
  expires_at: z.string(),
  created_at: z.string(),
});

export const insightsKpiSchema = z.object({
  label: z.string(),
  value: z.string(),
  delta: z.string(),
  note: z.string(),
});

export const insightsNavCardSchema = z.object({
  key: z.enum(["overview", "content", "conversation", "competitors", "alerts"]),
  title: z.string(),
  detail: z.string(),
  tag: z.string(),
});

export const insightsActionItemSchema = z.object({
  title: z.string(),
  detail: z.string(),
  priority: z.string(),
});

export const insightsOverviewStatSchema = z.object({
  label: z.string(),
  value: z.string(),
});

export const insightsTopicSchema = z.object({
  label: z.string(),
  value: z.string(),
});

export const insightsTopPostSchema = z.object({
  title: z.string(),
  meta: z.string(),
  metric: z.string(),
});

export const insightsContentKpiSchema = z.object({
  label: z.string(),
  value: z.string(),
});

export const insightsContentRowSchema = z.object({
  title: z.string(),
  format: z.string(),
  date: z.string(),
  metric: z.string(),
  sentiment: z.string(),
  topic: z.string(),
});

export const insightsConversationKpiSchema = z.object({
  label: z.string(),
  value: z.string(),
});

export const insightsFaqItemSchema = z.object({
  q: z.string(),
  count: z.string(),
});

export const insightsCompetitorRowSchema = z.object({
  name: z.string(),
  followers: z.string(),
  growth: z.string(),
  interactions: z.string(),
  er: z.string(),
  sentiment: z.string(),
  topic: z.string(),
});

export const insightsAlertTimelineSchema = z.object({
  date: z.string(),
  detail: z.string(),
  severity: z.string(),
});

export const competitorMetricSchema = z.object({
  label: z.string(),
  value: z.number(),
});

export const competitorProfileSchema = z.object({
  id: z.string(),
  name: z.string(),
  party: z.string(),
  focus: z.string(),
  socials: z.object({
    facebook: z.string().optional(),
    instagram: z.string().optional(),
    tiktok: z.string().optional(),
  }),
  metrics: z.object({
    growth: competitorMetricSchema,
    reach: competitorMetricSchema,
    sentiment: competitorMetricSchema,
    engagement: competitorMetricSchema,
  }),
});

export const competitorSnapshotSchema = z.object({
  clientId: z.string(),
  updatedAt: z.string(),
  competitors: z.array(competitorProfileSchema),
});

export const insightsSnapshotSchema = z.object({
  kpis: z.array(insightsKpiSchema),
  navCards: z.array(insightsNavCardSchema),
  actionSummary: z.array(z.string()),
  actionItems: z.array(insightsActionItemSchema),
  overviewStats: z.array(insightsOverviewStatSchema),
  topics: z.array(insightsTopicSchema),
  topPosts: z.array(insightsTopPostSchema),
  contentKpis: z.array(insightsContentKpiSchema),
  contentRows: z.array(insightsContentRowSchema),
  conversationKpis: z.array(insightsConversationKpiSchema),
  sentimentByTopic: z.array(insightsTopicSchema),
  faqItems: z.array(insightsFaqItemSchema),
  commentSamples: z.array(z.string()),
  competitors: z.array(insightsCompetitorRowSchema),
  competitorInsights: z.array(z.string()),
  alertTimeline: z.array(insightsAlertTimelineSchema),
  triggerPosts: z.array(z.string()),
  keywordChips: z.array(z.string()),
  alertRecommendations: z.array(z.string()),
});

export const socialDatasetSchema = z.object({
  posts: z.array(socialPostSchema),
  comments: z.array(socialCommentSchema),
  analysis: z.array(socialAnalysisSchema),
  competitorSnapshots: z.array(competitorSnapshotSchema),
  insights: insightsSnapshotSchema,
  updatedAt: z.string(),
});
