import { z } from "zod";
import { CampaignTypeSchema, StrategySchema } from "@/src/onboarding/schema";
import { OnboardingContextSchema } from "@/src/onboarding/schema";

export const campaignPlanSchema = z.object({
  politicalLevel: z.string().optional(),
  role: z.string().optional(),
  politicalRole: z.string().optional(),
  politicalParty: z.string().optional(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  birthDate: z.string().optional(),
  gender: z.string().optional(),
  birthPlace: z.string().optional(),
  residence: z.string().optional(),
  facebookUrl: z.string().optional(),
  tiktokUrl: z.string().optional(),
  instagramUrl: z.string().optional(),
  primaryStrategy: z.string().optional(),
  strategyCombination: z.string().optional(),
  assignments: z
    .array(
      z.object({
        strategy: StrategySchema,
        campaignType: CampaignTypeSchema,
      }),
    )
    .optional(),
});

export const onboardingRecordSchema = z.object({
  id: z.string().min(1),
  userId: z.string().min(1).nullable().optional(),
  clientId: z.string().min(1).nullable().optional(),
  context: OnboardingContextSchema,
  plan: campaignPlanSchema.nullable(),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

export const onboardingRecordsSchema = z.array(onboardingRecordSchema);
