import {
  pgTable,
  uuid,
  text,
  timestamp,
  integer,
  jsonb,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { clients } from "@/src/db/schema/clients";
import { organizations } from "@/src/db/schema/organizations";
import { users } from "@/src/db/schema/users";
import {
  analysisStatusEnum,
  insightsWindowEnum,
  runStatusEnum,
  scrapeJobTypeEnum,
  scrapeStatusEnum,
  socialPlatformEnum,
  tagEntityTypeEnum,
  tagKindEnum,
  timestamps,
} from "@/src/db/schema/enums";

export const socialAccounts = pgTable(
  "social_accounts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clientId: uuid("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    platform: socialPlatformEnum("platform").notNull(),
    handle: text("handle").notNull(),
    externalId: text("external_id"),
    url: text("url"),
    tokens: jsonb("tokens").$type<Record<string, unknown>>().default({}),
    meta: jsonb("meta").$type<Record<string, unknown>>().default({}),
    ...timestamps,
    disconnectedAt: timestamp("disconnected_at", { withTimezone: true }),
  },
  (t) => ({
    clientPlatformIdx: index("social_account_idx").on(t.clientId, t.platform),
  }),
);

export const socialPosts = pgTable(
  "social_posts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clientId: uuid("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    socialAccountId: uuid("social_account_id").references(
      () => socialAccounts.id,
      { onDelete: "set null" },
    ),
    platform: socialPlatformEnum("platform").notNull(),
    externalId: text("external_id").notNull(),
    url: text("url"),
    content: text("content"),
    author: text("author"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    scrapedAt: timestamp("scraped_at", { withTimezone: true }),
    raw: jsonb("raw").$type<Record<string, unknown>>().default({}),
    ...timestamps,
  },
  (t) => ({
    platformExternalUq: uniqueIndex("post_platform_external_uq").on(
      t.platform,
      t.externalId,
    ),
    clientIdx: index("post_client_idx").on(t.clientId),
    publishedIdx: index("post_published_idx").on(t.clientId, t.publishedAt),
  }),
);

export const socialComments = pgTable(
  "social_comments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    postId: uuid("post_id")
      .notNull()
      .references(() => socialPosts.id, { onDelete: "cascade" }),
    author: text("author"),
    comment: text("comment").notNull(),
    sentiment: text("sentiment"),
    score: integer("score"),
    raw: jsonb("raw").$type<Record<string, unknown>>().default({}),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => ({
    postIdx: index("social_comment_post_idx").on(t.postId),
  }),
);

export const socialMetricsTs = pgTable(
  "social_metrics_ts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    postId: uuid("post_id")
      .notNull()
      .references(() => socialPosts.id, { onDelete: "cascade" }),
    ts: timestamp("ts", { withTimezone: true }).notNull(),
    likes: integer("likes").notNull().default(0),
    comments: integer("comments").notNull().default(0),
    shares: integer("shares").notNull().default(0),
    views: integer("views").notNull().default(0),
    extra: jsonb("extra").$type<Record<string, unknown>>().default({}),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => ({
    postTsUq: uniqueIndex("social_metrics_post_ts_uq").on(t.postId, t.ts),
    postTsIdx: index("social_metrics_idx").on(t.postId, t.ts),
  }),
);

export const socialAnalysis = pgTable(
  "social_analysis",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    postId: uuid("post_id")
      .notNull()
      .references(() => socialPosts.id, { onDelete: "cascade" }),
    model: text("model").notNull(),
    modelVersion: text("model_version").notNull(),
    status: analysisStatusEnum("status").notNull().default("queued"),
    payload: jsonb("payload").$type<Record<string, unknown>>().default({}),
    analyzedAt: timestamp("analyzed_at", { withTimezone: true }),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => ({
    postIdx: index("analysis_post_idx").on(t.postId),
  }),
);

export const scrapeJobs = pgTable(
  "scrape_jobs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clientId: uuid("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    type: scrapeJobTypeEnum("type").notNull(),
    config: jsonb("config").$type<Record<string, unknown>>().default({}),
    status: scrapeStatusEnum("status").notNull().default("active"),
    ...timestamps,
  },
  (t) => ({
    clientIdx: index("scrape_job_client_idx").on(t.clientId),
  }),
);

export const scrapeRuns = pgTable(
  "scrape_runs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    jobId: uuid("job_id")
      .notNull()
      .references(() => scrapeJobs.id, { onDelete: "cascade" }),
    status: runStatusEnum("status").notNull().default("running"),
    stats: jsonb("stats").$type<Record<string, unknown>>().default({}),
    error: text("error"),
    startedAt: timestamp("started_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    finishedAt: timestamp("finished_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => ({
    jobIdx: index("scrape_run_job_idx").on(t.jobId),
  }),
);

export const competitors = pgTable(
  "competitors",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clientId: uuid("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    party: text("party"),
    level: text("level"),
    socials: jsonb("socials").$type<Record<string, unknown>>().default({}),
    meta: jsonb("meta").$type<Record<string, unknown>>().default({}),
    ...timestamps,
    archivedAt: timestamp("archived_at", { withTimezone: true }),
  },
  (t) => ({
    clientIdx: index("competitor_client_idx").on(t.clientId),
  }),
);

export const competitorSnapshots = pgTable(
  "competitor_snapshots",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    competitorId: uuid("competitor_id")
      .notNull()
      .references(() => competitors.id, { onDelete: "cascade" }),
    source: text("source").notNull(),
    modelVersion: text("model_version"),
    payload: jsonb("payload").$type<Record<string, unknown>>().default({}),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => ({
    competitorIdx: index("competitor_snapshot_idx").on(
      t.competitorId,
      t.createdAt,
    ),
  }),
);

export const competitorMetricsTs = pgTable(
  "competitor_metrics_ts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    competitorId: uuid("competitor_id")
      .notNull()
      .references(() => competitors.id, { onDelete: "cascade" }),
    ts: timestamp("ts", { withTimezone: true }).notNull(),
    metrics: jsonb("metrics").$type<Record<string, unknown>>().default({}),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => ({
    competitorUq: uniqueIndex("competitor_metrics_uq").on(t.competitorId, t.ts),
    competitorIdx: index("competitor_metrics_idx").on(t.competitorId, t.ts),
  }),
);

export const insightsSnapshots = pgTable(
  "insights_snapshots",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clientId: uuid("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    source: text("source").notNull(),
    modelVersion: text("model_version"),
    window: insightsWindowEnum("window").notNull().default("weekly"),
    payload: jsonb("payload").$type<Record<string, unknown>>().default({}),
    ...timestamps,
  },
  (t) => ({
    clientIdx: index("insights_client_idx").on(t.clientId, t.createdAt),
  }),
);

export const tags = pgTable(
  "tags",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    kind: tagKindEnum("kind").notNull().default("topic"),
    ...timestamps,
    archivedAt: timestamp("archived_at", { withTimezone: true }),
  },
  (t) => ({
    orgNameUq: uniqueIndex("tag_org_name_uq").on(t.organizationId, t.name),
  }),
);

export const taggables = pgTable(
  "taggables",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    tagId: uuid("tag_id")
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
    entityType: tagEntityTypeEnum("entity_type").notNull(),
    entityId: uuid("entity_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => ({
    taggableUq: uniqueIndex("taggable_uq").on(t.tagId, t.entityType, t.entityId),
    taggableEntityIdx: index("taggable_entity_idx").on(t.entityType, t.entityId),
  }),
);

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    clientId: uuid("client_id").references(() => clients.id, {
      onDelete: "set null",
    }),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    action: text("action").notNull(),
    entityType: text("entity_type").notNull(),
    entityId: uuid("entity_id"),
    payload: jsonb("payload").$type<Record<string, unknown>>().default({}),
    ip: text("ip"),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => ({
    orgIdx: index("audit_org_idx").on(t.organizationId, t.createdAt),
    clientIdx: index("audit_client_idx").on(t.clientId, t.createdAt),
  }),
);

export const socialAccountsRelations = relations(socialAccounts, ({ one, many }) => ({
  client: one(clients, {
    fields: [socialAccounts.clientId],
    references: [clients.id],
  }),
  posts: many(socialPosts),
}));

export const socialPostsRelations = relations(socialPosts, ({ one, many }) => ({
  client: one(clients, {
    fields: [socialPosts.clientId],
    references: [clients.id],
  }),
  account: one(socialAccounts, {
    fields: [socialPosts.socialAccountId],
    references: [socialAccounts.id],
  }),
  comments: many(socialComments),
  metrics: many(socialMetricsTs),
  analysis: many(socialAnalysis),
}));

export const socialCommentsRelations = relations(socialComments, ({ one }) => ({
  post: one(socialPosts, {
    fields: [socialComments.postId],
    references: [socialPosts.id],
  }),
}));

export const socialMetricsRelations = relations(socialMetricsTs, ({ one }) => ({
  post: one(socialPosts, {
    fields: [socialMetricsTs.postId],
    references: [socialPosts.id],
  }),
}));

export const socialAnalysisRelations = relations(socialAnalysis, ({ one }) => ({
  post: one(socialPosts, {
    fields: [socialAnalysis.postId],
    references: [socialPosts.id],
  }),
}));

export const scrapeJobsRelations = relations(scrapeJobs, ({ one, many }) => ({
  client: one(clients, {
    fields: [scrapeJobs.clientId],
    references: [clients.id],
  }),
  runs: many(scrapeRuns),
}));

export const scrapeRunsRelations = relations(scrapeRuns, ({ one }) => ({
  job: one(scrapeJobs, {
    fields: [scrapeRuns.jobId],
    references: [scrapeJobs.id],
  }),
}));

export const competitorsRelations = relations(competitors, ({ one, many }) => ({
  client: one(clients, {
    fields: [competitors.clientId],
    references: [clients.id],
  }),
  snapshots: many(competitorSnapshots),
  metrics: many(competitorMetricsTs),
}));

export const competitorSnapshotsRelations = relations(
  competitorSnapshots,
  ({ one }) => ({
    competitor: one(competitors, {
      fields: [competitorSnapshots.competitorId],
      references: [competitors.id],
    }),
  }),
);

export const competitorMetricsRelations = relations(
  competitorMetricsTs,
  ({ one }) => ({
    competitor: one(competitors, {
      fields: [competitorMetricsTs.competitorId],
      references: [competitors.id],
    }),
  }),
);

export const insightsSnapshotsRelations = relations(insightsSnapshots, ({ one }) => ({
  client: one(clients, {
    fields: [insightsSnapshots.clientId],
    references: [clients.id],
  }),
}));

export const tagsRelations = relations(tags, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [tags.organizationId],
    references: [organizations.id],
  }),
  taggables: many(taggables),
}));

export const taggablesRelations = relations(taggables, ({ one }) => ({
  organization: one(organizations, {
    fields: [taggables.organizationId],
    references: [organizations.id],
  }),
  tag: one(tags, {
    fields: [taggables.tagId],
    references: [tags.id],
  }),
}));

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  organization: one(organizations, {
    fields: [auditLogs.organizationId],
    references: [organizations.id],
  }),
  client: one(clients, {
    fields: [auditLogs.clientId],
    references: [clients.id],
  }),
  user: one(users, {
    fields: [auditLogs.userId],
    references: [users.id],
  }),
}));
