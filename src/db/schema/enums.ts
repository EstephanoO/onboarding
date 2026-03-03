import {
  date,
  integer,
  jsonb,
  pgEnum,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

export const orgPlanEnum = pgEnum("org_plan", [
  "free",
  "pro",
  "enterprise",
]);

export const statusEnum = pgEnum("status", [
  "active",
  "inactive",
  "suspended",
]);

export const roleScopeEnum = pgEnum("role_scope", ["org", "client"]);

export const boardTypeEnum = pgEnum("board_type", [
  "agenda",
  "content",
  "campaign",
  "sales",
]);

export const cardKindEnum = pgEnum("card_kind", [
  "task",
  "post",
  "event",
  "brief",
  "asset",
]);

export const cardStatusEnum = pgEnum("card_status", [
  "todo",
  "doing",
  "blocked",
  "done",
  "archived",
]);

export const assigneeRoleEnum = pgEnum("assignee_role", [
  "owner",
  "executor",
  "reviewer",
]);

export const attachmentTypeEnum = pgEnum("attachment_type", [
  "image",
  "pdf",
  "doc",
  "link",
]);

export const socialPlatformEnum = pgEnum("social_platform", [
  "facebook",
  "instagram",
  "tiktok",
  "x",
  "youtube",
]);

export const analysisStatusEnum = pgEnum("analysis_status", [
  "queued",
  "done",
  "failed",
]);

export const scrapeJobTypeEnum = pgEnum("scrape_job_type", [
  "posts",
  "comments",
  "metrics",
  "competitors",
]);

export const scrapeStatusEnum = pgEnum("scrape_status", ["active", "paused"]);

export const runStatusEnum = pgEnum("run_status", [
  "running",
  "success",
  "failed",
]);

export const insightsWindowEnum = pgEnum("insights_window", [
  "daily",
  "weekly",
  "monthly",
]);

export const tagKindEnum = pgEnum("tag_kind", [
  "topic",
  "place",
  "person",
  "campaign",
]);

export const tagEntityTypeEnum = pgEnum("tag_entity_type", [
  "card",
  "post",
  "client",
  "competitor",
]);

export const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
};

export const softDelete = {
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
};

export const varcharColumn = varchar;
export const dateColumn = date;
export const integerColumn = integer;
export const jsonbColumn = jsonb;
