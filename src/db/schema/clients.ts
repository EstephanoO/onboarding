import {
  pgTable,
  uuid,
  text,
  jsonb,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { organizations, roles } from "@/src/db/schema/organizations";
import { clientWorkers, users } from "@/src/db/schema/users";
import { onboardingRecords } from "@/src/db/schema/onboarding";
import { boards, cards, labels } from "@/src/db/schema/agenda";
import {
  socialAccounts,
  socialPosts,
  competitorSnapshots,
  insightsSnapshots,
} from "@/src/db/schema/social";
import { dateColumn, softDelete, statusEnum, timestamps } from "@/src/db/schema/enums";

export const clients = pgTable(
  "clients",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    status: statusEnum("status").notNull().default("active"),
    politicalLevel: text("political_level"),
    politicalRole: text("political_role"),
    politicalParty: text("political_party"),
    firstName: text("first_name").notNull(),
    lastName: text("last_name").notNull(),
    birthDate: dateColumn("birth_date"),
    gender: text("gender"),
    birthPlace: text("birth_place"),
    residence: text("residence"),
    primaryStrategy: text("primary_strategy"),
    strategyCombination: text("strategy_combination"),
    settings: jsonb("settings").$type<Record<string, unknown>>().default({}),
    ...timestamps,
    ...softDelete,
  },
  (t) => ({
    orgIdx: index("client_org_idx").on(t.organizationId),
    nameIdx: index("client_name_idx").on(t.lastName, t.firstName),
  }),
);

export const clientMemberships = pgTable(
  "client_memberships",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clientId: uuid("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    roleId: uuid("role_id").references(() => roles.id, { onDelete: "set null" }),
    status: statusEnum("status").notNull().default("active"),
    permissionsOverride: jsonb("permissions_override")
      .$type<Record<string, unknown>>()
      .default({}),
    ...timestamps,
  },
  (t) => ({
    clientMemberUq: uniqueIndex("client_member_uq").on(t.clientId, t.userId),
    clientMemberClientIdx: index("client_member_client_idx").on(t.clientId),
    clientMemberUserIdx: index("client_member_user_idx").on(t.userId),
  }),
);

export const clientsRelations = relations(clients, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [clients.organizationId],
    references: [organizations.id],
  }),
  memberships: many(clientMemberships),
  onboardingRecords: many(onboardingRecords),
  boards: many(boards),
  cards: many(cards),
  labels: many(labels),
  workers: many(clientWorkers),
  socialAccounts: many(socialAccounts),
  socialPosts: many(socialPosts),
  competitorSnapshots: many(competitorSnapshots),
  insightsSnapshots: many(insightsSnapshots),
}));

export const clientMembershipsRelations = relations(
  clientMemberships,
  ({ one }) => ({
    client: one(clients, {
      fields: [clientMemberships.clientId],
      references: [clients.id],
    }),
    user: one(users, {
      fields: [clientMemberships.userId],
      references: [users.id],
    }),
    role: one(roles, {
      fields: [clientMemberships.roleId],
      references: [roles.id],
    }),
  }),
);
