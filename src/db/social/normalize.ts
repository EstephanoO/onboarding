import { socialDatasetSchema } from "@/src/db/social/schema";
import { socialSeedDataset } from "@/src/db/social/seed";
import type { SocialDataset } from "@/src/db/social/types";

export const defaultSocialDataset = (): SocialDataset => socialSeedDataset;

export const normalizeSocialDataset = (value: unknown): SocialDataset => {
  const result = socialDatasetSchema.safeParse(value);
  if (result.success) return result.data as SocialDataset;
  return defaultSocialDataset();
};
