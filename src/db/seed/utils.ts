import { randomUUID } from "crypto";

export const toIso = (value?: string | null) => (value ? new Date(value).toISOString() : null);

export const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");

export const mapStatus = (status?: string | null) => {
  if (status === "inactivo") return "inactive";
  if (status === "archivado") return "suspended";
  return "active";
};

export const mapUserRoleName = (role?: string | null) => {
  if (role === "cliente") return "owner";
  if (role === "admin") return "admin";
  if (role === "trabajador") return "strategist";
  return "viewer";
};

export const mapCardStatus = (value?: string | null) => {
  if (value === "in_progress") return "doing";
  if (value === "blocked") return "blocked";
  if (value === "done") return "done";
  if (value === "archived") return "archived";
  return "todo";
};

export const mapCardPriority = (value?: string | number | null) => {
  if (typeof value === "number") return value;
  if (value === "p0") return 0;
  if (value === "p1") return 1;
  if (value === "p3") return 3;
  return 2;
};

export const mapCardKind = (value?: string | null) => {
  const normalized = (value ?? "").toLowerCase();
  if (["task", "post", "event", "brief", "asset"].includes(normalized)) {
    return normalized;
  }
  if (normalized === "reunion" || normalized === "evento") return "event";
  return "task";
};

export const mapPlatform = (value?: string | null) => {
  switch ((value ?? "").toLowerCase()) {
    case "fb":
    case "facebook":
      return "facebook";
    case "ig":
    case "instagram":
      return "instagram";
    case "tt":
    case "tiktok":
      return "tiktok";
    case "x":
    case "twitter":
      return "x";
    case "youtube":
      return "youtube";
    default:
      return "facebook";
  }
};

export const buildIdMap = <T extends { id: string }>(rows: T[]) => {
  const map = new Map<string, string>();
  rows.forEach((row) => {
    map.set(row.id, randomUUID());
  });
  return map;
};
