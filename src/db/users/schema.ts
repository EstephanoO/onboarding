import { z } from "zod";
import type { UserRecord, UserRole, UserStatus } from "@/src/db/users/types";

export const userRoleSchema = z.enum(["admin", "cliente", "trabajador"]);

export const userStatusSchema = z.enum(["activo", "inactivo"]);

export const userRecordSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  role: userRoleSchema,
  status: userStatusSchema,
  email: z.string().min(1).nullable().optional(),
  phone: z.string().min(1).nullable().optional(),
  avatarUrl: z.string().min(1).nullable().optional(),
  position: z.string().min(1).nullable().optional(),
  team: z.string().min(1).nullable().optional(),
  notes: z.string().min(1).nullable().optional(),
  profile: z.record(z.string(), z.unknown()).nullable().optional(),
  clientId: z.string().min(1).nullable().optional(),
  onboardingId: z.string().min(1).nullable().optional(),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1).nullable().optional(),
});

export const userRecordsSchema = z.array(userRecordSchema);

export type UserRoleInput = z.infer<typeof userRoleSchema> & UserRole;
export type UserStatusInput = z.infer<typeof userStatusSchema> & UserStatus;
export type UserRecordInput = z.infer<typeof userRecordSchema> & UserRecord;
