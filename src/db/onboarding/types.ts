import type { OnboardingContext } from "@/src/onboarding/types";
import type { CampaignPlan } from "@/src/onboarding/services/transformer";

export type OnboardingRecord = {
  id: string;
  userId?: string | null;
  clientId?: string | null;
  context: OnboardingContext;
  plan: CampaignPlan | null;
  createdAt: string;
  updatedAt: string;
};
