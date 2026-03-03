import { z } from "zod";

export const PoliticalLevelSchema = z.enum([
  "GOBIERNO_LOCAL",
  "PARLAMENTARIO",
  "PRESIDENCIAL",
]);

export const RoleSchema = z.enum(["candidato", "estratega"]);

export const PoliticalRoleSchema = z.enum([
  "gobernador_regional",
  "alcalde_provincial",
  "alcalde_distrital",
  "senador_nacional",
  "senador_distrito_multiple",
  "diputado",
  "parlamentario_andino",
  "presidente",
]);

export const StrategySchema = z.enum([
  "territorial",
  "digital",
  "movilizacion",
  "alianzas",
  "legal",
]);

export const CampaignStrategySchema = z.enum([
  "RACIONAL",
  "EMOTIVA",
  "INSTINTIVA",
  "MIXTO",
]);

export const CampaignTypeSchema = z.enum(["OFICIAL", "NO_OFICIAL"]);

export const StepTypeSchema = z.enum([
  "info",
  "single-select",
  "multi-select",
  "form",
  "drag-drop",
]);

export const StrategyAssignmentSchema = z.object({
  strategy: StrategySchema,
  campaignType: CampaignTypeSchema,
});

export const OnboardingContextSchema = z.object({
  role: RoleSchema.optional(),
  politicalLevel: PoliticalLevelSchema.optional(),
  politicalRole: PoliticalRoleSchema.optional(),
  politicalParty: z.string().min(1).optional(),
  campaignStrategy: CampaignStrategySchema.optional(),
  strategyCombination: z.string().min(1).optional(),
  strategyAssignments: z.array(StrategyAssignmentSchema).optional(),
  campaignProfile: z
    .object({
      firstName: z.string().min(1),
      lastName: z.string().min(1),
      birthDate: z.string().min(1),
      gender: z.string().min(1),
      birthPlace: z.string().min(1),
      residence: z.string().min(1),
      facebookUrl: z.string().optional(),
      tiktokUrl: z.string().optional(),
      instagramUrl: z.string().optional(),
    })
    .optional(),
});

export const OnboardingProfileSchema = z.object({
  role: z.string().optional(),
  politicalLevel: z.string().optional(),
  politicalRole: z.string().optional(),
  politicalParty: z.string().optional(),
  campaignStrategy: z.string().optional(),
  strategyCombination: z.string().optional(),
  strategyAssignments: z.array(z.any()).optional(),
  campaignProfile: z
    .object({
      firstName: z.string().optional(),
      lastName: z.string().optional(),
      birthDate: z.string().optional(),
      gender: z.string().optional(),
      birthPlace: z.string().optional(),
      residence: z.string().optional(),
      facebookUrl: z.string().optional(),
      tiktokUrl: z.string().optional(),
      instagramUrl: z.string().optional(),
    })
    .optional(),
});

export type OnboardingProfile = z.infer<typeof OnboardingProfileSchema>;
