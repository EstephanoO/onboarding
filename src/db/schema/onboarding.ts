import { pgTable, uuid, varchar, jsonb, index } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { clients } from "@/src/db/schema/clients";
import { users } from "@/src/db/schema/users";
import { timestamps } from "@/src/db/schema/enums";

export const onboardingRecords = pgTable(
  "onboarding_records",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clientId: uuid("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    createdByUserId: uuid("created_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    status: varchar("status", { length: 40 }).notNull().default("draft"),
    context: jsonb("context")
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    plan: jsonb("plan")
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    notes: jsonb("notes")
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    ...timestamps,
  },
  (t) => ({
    clientCreatedIdx: index("onboarding_records_client_created_idx").on(
      t.clientId,
      t.createdAt,
    ),
  }),
);

export const onboardingRecordsRelations = relations(onboardingRecords, ({ one }) => ({
  client: one(clients, {
    fields: [onboardingRecords.clientId],
    references: [clients.id],
  }),
  createdBy: one(users, {
    fields: [onboardingRecords.createdByUserId],
    references: [users.id],
  }),
}));
