export type UserRole = "admin" | "cliente" | "trabajador";

export type UserStatus = "activo" | "inactivo";

export type UserRecord = {
  id: string;
  name: string;
  role: UserRole;
  status: UserStatus;
  email?: string | null;
  phone?: string | null;
  avatarUrl?: string | null;
  position?: string | null;
  team?: string | null;
  notes?: string | null;
  profile?: Record<string, unknown> | null;
  clientId?: string | null;
  onboardingId?: string | null;
  createdAt: string;
  updatedAt?: string | null;
};
