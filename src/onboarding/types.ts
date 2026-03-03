import type { z } from "zod";
import {
  CampaignStrategySchema,
  CampaignTypeSchema,
  OnboardingContextSchema,
  OnboardingProfileSchema,
  PoliticalLevelSchema,
  PoliticalRoleSchema,
  RoleSchema,
  StepTypeSchema,
  StrategyAssignmentSchema,
  StrategySchema,
} from "@/src/onboarding/schema";

export type PoliticalLevel = z.infer<typeof PoliticalLevelSchema>;
export type Role = z.infer<typeof RoleSchema>;
export type PoliticalRole = z.infer<typeof PoliticalRoleSchema>;
export type Strategy = z.infer<typeof StrategySchema>;
export type CampaignStrategy = z.infer<typeof CampaignStrategySchema>;
export type CampaignType = z.infer<typeof CampaignTypeSchema>;
export type StepType = z.infer<typeof StepTypeSchema>;
export type StrategyAssignment = z.infer<typeof StrategyAssignmentSchema>;
export type OnboardingContext = z.infer<typeof OnboardingContextSchema>;
export type OnboardingProfile = z.infer<typeof OnboardingProfileSchema>;

export type FlowOption = {
  value: string;
  label: string;
  description?: string;
  detailedDescription?: string;
  benefits?: string[];
  icon?: string;
  logoUrl?: string;
};

export type OnboardingOption = FlowOption;

export type FormField = {
  id:
    | "firstName"
    | "lastName"
    | "birthDate"
    | "gender"
    | "birthPlace"
    | "residence"
    | "facebookUrl"
    | "tiktokUrl"
    | "instagramUrl";
  label: string;
  type: "text" | "select" | "date";
  required?: boolean;
  placeholder?: string;
  options?: Array<{ value: string; label: string }>;
};

export type OnboardingStep = {
  id: keyof OnboardingContext | "intro" | "strategyCombination";
  title: string;
  subtitle?: string;
  guideText?: string;
  type: StepType;
  options?: FlowOption[];
  fields?: FormField[];
};
