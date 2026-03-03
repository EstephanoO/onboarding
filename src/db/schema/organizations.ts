import {
  pgTable,
  uuid,
  text,
  timestamp,
  jsonb,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import {
  orgPlanEnum,
  roleScopeEnum,
  statusEnum,
  timestamps,
  softDelete,
} from "@/src/db/schema/enums";
import { users } from "@/src/db/schema/users";
import { clients } from "@/src/db/schema/clients";

export const organizations = pgTable(
  "organizations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    plan: orgPlanEnum("plan").notNull().default("free"),
    status: statusEnum("status").notNull().default("active"),
    ...timestamps,
    ...softDelete,
  },
  (t) => ({
    statusIdx: index("org_status_idx").on(t.status),
  }),
);

export const roles = pgTable(
  "roles",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    scope: roleScopeEnum("scope").notNull(),
    name: text("name").notNull(),
    permissions: jsonb("permissions")
      .$type<Record<string, unknown>>()
      .notNull(),
    ...timestamps,
  },
  (t) => ({
    orgScopeNameUq: uniqueIndex("role_org_scope_name_uq").on(
      t.organizationId,
      t.scope,
      t.name,
    ),
  }),
);

export const orgMemberships = pgTable(
  "org_memberships",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    roleId: uuid("role_id").references(() => roles.id, { onDelete: "set null" }),
    status: statusEnum("status").notNull().default("active"),
    ...timestamps,
  },
  (t) => ({
    orgMemberUq: uniqueIndex("org_member_uq").on(t.organizationId, t.userId),
    orgMemberOrgIdx: index("org_member_org_idx").on(t.organizationId),
    orgMemberUserIdx: index("org_member_user_idx").on(t.userId),
  }),
);

export const organizationsRelations = relations(organizations, ({ many }) => ({
  roles: many(roles),
  memberships: many(orgMemberships),
  users: many(users),
  clients: many(clients),
}));

export const rolesRelations = relations(roles, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [roles.organizationId],
    references: [organizations.id],
  }),
  memberships: many(orgMemberships),
}));

export const orgMembershipsRelations = relations(orgMemberships, ({ one }) => ({
  organization: one(organizations, {
    fields: [orgMemberships.organizationId],
    references: [organizations.id],
  }),
  user: one(users, {
    fields: [orgMemberships.userId],
    references: [users.id],
  }),
  role: one(roles, {
    fields: [orgMemberships.roleId],
    references: [roles.id],
  }),
}));
