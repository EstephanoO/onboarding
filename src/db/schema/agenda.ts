import {
  pgTable,
  uuid,
  text,
  timestamp,
  integer,
  boolean,
  jsonb,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { organizations } from "@/src/db/schema/organizations";
import { clients } from "@/src/db/schema/clients";
import { users } from "@/src/db/schema/users";
import {
  assigneeRoleEnum,
  attachmentTypeEnum,
  boardTypeEnum,
  cardKindEnum,
  cardStatusEnum,
  softDelete,
  statusEnum,
  timestamps,
} from "@/src/db/schema/enums";

export const boards = pgTable(
  "boards",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    clientId: uuid("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    type: boardTypeEnum("type").notNull().default("agenda"),
    status: statusEnum("status").notNull().default("active"),
    position: integer("position").notNull().default(0),
    ...timestamps,
    archivedAt: timestamp("archived_at", { withTimezone: true }),
  },
  (t) => ({
    clientIdx: index("board_client_idx").on(t.clientId),
    orgIdx: index("board_org_idx").on(t.organizationId),
  }),
);

export const lists = pgTable(
  "lists",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    boardId: uuid("board_id")
      .notNull()
      .references(() => boards.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    position: integer("position").notNull().default(0),
    ...timestamps,
    archivedAt: timestamp("archived_at", { withTimezone: true }),
  },
  (t) => ({
    boardIdx: index("list_board_idx").on(t.boardId),
  }),
);

export const cards = pgTable(
  "cards",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    clientId: uuid("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    listId: uuid("list_id")
      .notNull()
      .references(() => lists.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    content: text("content"),
    dueAt: timestamp("due_at", { withTimezone: true }),
    startAt: timestamp("start_at", { withTimezone: true }),
    kind: cardKindEnum("kind").notNull().default("task"),
    status: cardStatusEnum("status").notNull().default("todo"),
    priority: integer("priority").notNull().default(1),
    position: integer("position").notNull().default(0),
    metadata: jsonb("metadata")
      .$type<Record<string, unknown>>()
      .default({}),
    ...timestamps,
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    ...softDelete,
  },
  (t) => ({
    clientStatusDueIdx: index("card_client_status_due_idx").on(
      t.clientId,
      t.status,
      t.dueAt,
    ),
    listPosIdx: index("card_list_pos_idx").on(t.listId, t.position),
    clientKindIdx: index("card_client_kind_idx").on(t.clientId, t.kind),
  }),
);

export const cardAssignees = pgTable(
  "card_assignees",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    cardId: uuid("card_id")
      .notNull()
      .references(() => cards.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: assigneeRoleEnum("role").notNull().default("executor"),
    assignedAt: timestamp("assigned_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => ({
    cardUserUq: uniqueIndex("card_assignee_uq").on(t.cardId, t.userId),
    cardIdx: index("card_assignee_card_idx").on(t.cardId),
    userIdx: index("card_assignee_user_idx").on(t.userId),
  }),
);

export const cardComments = pgTable(
  "card_comments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    cardId: uuid("card_id")
      .notNull()
      .references(() => cards.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    body: text("body").notNull(),
    ...timestamps,
    ...softDelete,
  },
  (t) => ({
    cardIdx: index("card_comment_card_idx").on(t.cardId),
  }),
);

export const cardAttachments = pgTable(
  "card_attachments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    cardId: uuid("card_id")
      .notNull()
      .references(() => cards.id, { onDelete: "cascade" }),
    uploadedByUserId: uuid("uploaded_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    type: attachmentTypeEnum("type").notNull(),
    url: text("url").notNull(),
    filename: text("filename"),
    sizeBytes: integer("size_bytes"),
    meta: jsonb("meta").$type<Record<string, unknown>>().default({}),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    ...softDelete,
  },
  (t) => ({
    cardIdx: index("card_attach_card_idx").on(t.cardId),
  }),
);

export const checklists = pgTable(
  "checklists",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    cardId: uuid("card_id")
      .notNull()
      .references(() => cards.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    position: integer("position").notNull().default(0),
    ...timestamps,
  },
  (t) => ({
    cardIdx: index("checklist_card_idx").on(t.cardId),
  }),
);

export const checklistItems = pgTable(
  "checklist_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    checklistId: uuid("checklist_id")
      .notNull()
      .references(() => checklists.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    isDone: boolean("is_done").notNull().default(false),
    position: integer("position").notNull().default(0),
    doneAt: timestamp("done_at", { withTimezone: true }),
    doneByUserId: uuid("done_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    ...timestamps,
  },
  (t) => ({
    checklistIdx: index("checklist_item_idx").on(t.checklistId, t.position),
  }),
);

export const labels = pgTable(
  "labels",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    color: text("color"),
    ...timestamps,
    archivedAt: timestamp("archived_at", { withTimezone: true }),
  },
  (t) => ({
    orgNameUq: uniqueIndex("label_org_name_uq").on(t.organizationId, t.name),
  }),
);

export const cardLabels = pgTable(
  "card_labels",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    cardId: uuid("card_id")
      .notNull()
      .references(() => cards.id, { onDelete: "cascade" }),
    labelId: uuid("label_id")
      .notNull()
      .references(() => labels.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => ({
    cardLabelUq: uniqueIndex("card_label_uq").on(t.cardId, t.labelId),
    cardIdx: index("card_label_card_idx").on(t.cardId),
  }),
);

export const boardsRelations = relations(boards, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [boards.organizationId],
    references: [organizations.id],
  }),
  client: one(clients, {
    fields: [boards.clientId],
    references: [clients.id],
  }),
  lists: many(lists),
}));

export const listsRelations = relations(lists, ({ one, many }) => ({
  board: one(boards, {
    fields: [lists.boardId],
    references: [boards.id],
  }),
  cards: many(cards),
}));

export const cardsRelations = relations(cards, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [cards.organizationId],
    references: [organizations.id],
  }),
  client: one(clients, {
    fields: [cards.clientId],
    references: [clients.id],
  }),
  list: one(lists, {
    fields: [cards.listId],
    references: [lists.id],
  }),
  assignees: many(cardAssignees),
  comments: many(cardComments),
  attachments: many(cardAttachments),
  checklists: many(checklists),
  labels: many(cardLabels),
}));

export const cardAssigneesRelations = relations(cardAssignees, ({ one }) => ({
  card: one(cards, {
    fields: [cardAssignees.cardId],
    references: [cards.id],
  }),
  user: one(users, {
    fields: [cardAssignees.userId],
    references: [users.id],
  }),
}));

export const cardCommentsRelations = relations(cardComments, ({ one }) => ({
  card: one(cards, {
    fields: [cardComments.cardId],
    references: [cards.id],
  }),
  user: one(users, {
    fields: [cardComments.userId],
    references: [users.id],
  }),
}));

export const cardAttachmentsRelations = relations(cardAttachments, ({ one }) => ({
  card: one(cards, {
    fields: [cardAttachments.cardId],
    references: [cards.id],
  }),
  uploader: one(users, {
    fields: [cardAttachments.uploadedByUserId],
    references: [users.id],
  }),
}));

export const checklistsRelations = relations(checklists, ({ one, many }) => ({
  card: one(cards, {
    fields: [checklists.cardId],
    references: [cards.id],
  }),
  items: many(checklistItems),
}));

export const checklistItemsRelations = relations(checklistItems, ({ one }) => ({
  checklist: one(checklists, {
    fields: [checklistItems.checklistId],
    references: [checklists.id],
  }),
  doneBy: one(users, {
    fields: [checklistItems.doneByUserId],
    references: [users.id],
  }),
}));

export const labelsRelations = relations(labels, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [labels.organizationId],
    references: [organizations.id],
  }),
  cards: many(cardLabels),
}));

export const cardLabelsRelations = relations(cardLabels, ({ one }) => ({
  card: one(cards, {
    fields: [cardLabels.cardId],
    references: [cards.id],
  }),
  label: one(labels, {
    fields: [cardLabels.labelId],
    references: [labels.id],
  }),
}));
