import {
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
  jsonb,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { organizations, orgMemberships } from "@/src/db/schema/organizations";
import { onboardingRecords } from "@/src/db/schema/onboarding";
import { clientMemberships } from "@/src/db/schema/clients";
import { clients } from "@/src/db/schema/clients";
import { softDelete, statusEnum, timestamps } from "@/src/db/schema/enums";

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    email: varchar("email", { length: 320 }).notNull(),
    phone: varchar("phone", { length: 50 }),
    avatarUrl: text("avatar_url"),
    status: statusEnum("status").notNull().default("active"),
    profile: jsonb("profile")
      .$type<Record<string, unknown>>()
      .default({}),
    ...timestamps,
    ...softDelete,
  },
  (t) => ({
    orgEmailUq: uniqueIndex("user_org_email_uq").on(t.organizationId, t.email),
    orgIdx: index("user_org_idx").on(t.organizationId),
  }),
);

export const clientWorkers = pgTable(
  "client_workers",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    clientId: uuid("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: text("role").notNull().default("member"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    clientWorkerUq: uniqueIndex("client_worker_uq").on(t.clientId, t.userId),
    clientWorkerClientIdx: index("client_worker_client_idx").on(t.clientId),
    clientWorkerUserIdx: index("client_worker_user_idx").on(t.userId),
  }),
);

export const clientWorkersRelations = relations(clientWorkers, ({ one }) => ({
  client: one(clients, {
    fields: [clientWorkers.clientId],
    references: [clients.id],
  }),
  user: one(users, {
    fields: [clientWorkers.userId],
    references: [users.id],
  }),
}));

export const usersRelations = relations(users, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [users.organizationId],
    references: [organizations.id],
  }),
  orgMemberships: many(orgMemberships),
  clientMemberships: many(clientMemberships),
  clientWorkers: many(clientWorkers),
  onboardingCreated: many(onboardingRecords),
}));
