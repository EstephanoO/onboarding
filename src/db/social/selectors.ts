import { insightsSeed } from "@/src/ui/fixtures/social/insights";
import { socialStorage } from "@/src/db/social/storage";
import type { SocialDataset } from "@/src/db/social/types";

export type SocialOverview = {
  totalPosts: number;
  totalComments: number;
  avgScore: number;
  competitorCount: number;
};

export const getSocialDataset = (): SocialDataset => socialStorage.load();

export const getInsightsSnapshot = () => {
  const dataset = socialStorage.load();
  return dataset.insights ?? insightsSeed;
};

export const buildSocialOverview = (
  dataset: SocialDataset,
  clientId?: string | null,
): SocialOverview => {
  const totalPosts = dataset.posts.length;
  const totalComments = dataset.comments.length;
  const avgScore = Math.round(
    dataset.analysis.reduce((sum, item) => sum + item.ai_analysis.score, 0) /
      Math.max(dataset.analysis.length, 1),
  );
  const competitorCount =
    dataset.competitorSnapshots.find((snapshot) => snapshot.clientId === clientId)
      ?.competitors.length ?? 0;

  return { totalPosts, totalComments, avgScore, competitorCount };
};
