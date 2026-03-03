import analysis from "@/src/db/constants/analysis.json";
import comments from "@/src/db/constants/comments.json";
import posts from "@/src/db/constants/posts.json";
import { competitorSnapshots } from "@/src/db/constants/competitors";
import { insightsSeed } from "@/src/ui/fixtures/social/insights";
import type { SocialDataset } from "@/src/db/social/types";

export const socialSeedDataset: SocialDataset = {
  posts: posts as SocialDataset["posts"],
  comments: comments as SocialDataset["comments"],
  analysis: analysis as SocialDataset["analysis"],
  competitorSnapshots,
  insights: insightsSeed,
  updatedAt: "2026-01-19T08:00:00.000Z",
};
