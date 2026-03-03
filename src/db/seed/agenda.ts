import { randomUUID } from "crypto";
import type { PoolClient } from "pg";
import tasksSeed from "@/src/db/constants/tasks.json";
import { usersSeed } from "@/src/db/users/seed";
import { mapCardKind, mapCardPriority, mapCardStatus } from "@/src/db/seed/utils";

type CardAssignment = {
  kind: "person" | "role";
  userId?: string;
  role?: string;
  quantity?: number;
};

type TaskCardSeed = {
  title: string;
  content?: string;
  kind?: string;
  status?: string;
  priority?: string | number;
  impact?: string;
  objective?: string;
  labels?: string[];
  tags?: string[];
  checklists?: string[];
  links?: string[];
  workers?: string[];
  workerIds?: string[];
  assignments?: CardAssignment[];
  date?: string | null;
  startAt?: string | null;
};

type TaskListSeed = {
  name: string;
  cards?: TaskCardSeed[];
};

type TaskBoardSeed = {
  board: {
    name: string;
    type: string;
    lists: TaskListSeed[];
  };
};

export const seedBoards = async (
  db: PoolClient,
  organizationId: string,
  clientIdMap: Map<string, string>,
  userIdMap: Map<string, string>,
) => {
  const labelMap = new Map<string, string>();
  const clients = [...clientIdMap.values()];
  const seed = tasksSeed as TaskBoardSeed;
  const now = new Date().toISOString();

  for (const clientId of clients) {
    const boardId = randomUUID();
    await db.query(
      `
        INSERT INTO boards (id, organization_id, client_id, name, type, status, position, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      `,
      [
        boardId,
        organizationId,
        clientId,
        seed.board.name,
        "agenda",
        "active",
        0,
        now,
        now,
      ],
    );

    let listPosition = 0;
    for (const list of seed.board.lists) {
      const listId = randomUUID();
      const listNow = new Date().toISOString();
      await db.query(
        `
          INSERT INTO lists (id, board_id, name, position, created_at, updated_at)
          VALUES ($1, $2, $3, $4, $5, $6)
        `,
        [
          listId,
          boardId,
          list.name,
          listPosition,
          listNow,
          listNow,
        ],
      );
      listPosition += 1;

      let cardPosition = 0;
      for (const card of list.cards ?? []) {
        const cardId = randomUUID();
        const cardTags = card.tags;
        const cardWorkerIds = card.workerIds;
        const cardAssignments = card.assignments;
        const cardObjective = card.objective ?? null;
        const cardImpact = card.impact ?? null;
        const cardLabels = card.labels;
        const cardChecklists = card.checklists;
        const cardLinks = card.links;
        const cardWorkers = card.workers;
        const cardDate = card.date ?? null;
        const cardStartAt = typeof card.startAt === "string" ? card.startAt : null;
        const cardKind = typeof card.kind === "string" ? card.kind : null;
        const cardPriority =
          typeof card.priority === "string" || typeof card.priority === "number"
            ? card.priority
            : null;
        const normalizedKind = mapCardKind(cardKind ?? null);
        const isEvent = normalizedKind === "event";
        const hasTime = typeof cardDate === "string" && cardDate.includes("T");
        const dueAt = isEvent ? null : cardDate;
        const startAt = isEvent ? cardStartAt ?? cardDate ?? null : null;
        const metadata: {
          impact: string | null;
          objective: string | null;
          labels: string[];
          tags: string[];
          checklist: string[];
          links: string[];
          workers: string[];
          workerIds: string[];
          assignments: CardAssignment[];
          sourceStatus: string | null;
          sourceKind: string | null;
          allDay: boolean;
          assignmentRoles?: Array<{ role: string; quantity: number }>;
        } = {
          impact: cardImpact ?? null,
          objective: cardObjective ?? null,
          labels: cardLabels ?? [],
          tags: cardTags ?? [],
          checklist: cardChecklists ?? [],
          links: cardLinks ?? [],
          workers: cardWorkers ?? [],
          workerIds: cardWorkerIds ?? [],
          assignments: cardAssignments ?? [],
          sourceStatus: card.status ?? null,
          sourceKind: cardKind ?? null,
          allDay: Boolean(cardDate && !hasTime),
        };
        const cardNow = new Date().toISOString();
        await db.query(
          `
            INSERT INTO cards (
              id,
              organization_id,
              client_id,
              list_id,
              title,
              content,
              due_at,
              start_at,
              kind,
              status,
              priority,
              position,
              metadata,
              created_at,
              updated_at
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
          `,
          [
            cardId,
            organizationId,
            clientId,
            listId,
            card.title,
            (typeof card.content === "string" ? card.content : null) ??
              cardObjective ??
              null,
            dueAt,
            startAt,
            normalizedKind,
            mapCardStatus(card.status ?? null),
            mapCardPriority(cardPriority ?? null),
            cardPosition,
            metadata,
            cardNow,
            cardNow,
          ],
        );

        const cardLabelValues: string[] = [];
        const cardLabelParams: Array<string | number> = [];
        let cardLabelIndex = 1;

        for (const labelName of cardLabels ?? []) {
          const key = `${organizationId}:${labelName}`;
          let labelId = labelMap.get(key);
          if (!labelId) {
            labelId = randomUUID();
            labelMap.set(key, labelId);
            await db.query(
              `
                INSERT INTO labels (id, organization_id, name, created_at, updated_at)
                VALUES ($1, $2, $3, $4, $5)
              `,
              [
                labelId,
                organizationId,
                labelName,
                cardNow,
                cardNow,
              ],
            );
          }
          cardLabelValues.push(
            `($${cardLabelIndex}, $${cardLabelIndex + 1}, $${cardLabelIndex + 2}, $${cardLabelIndex + 3})`,
          );
          cardLabelParams.push(randomUUID(), cardId, labelId, cardNow);
          cardLabelIndex += 4;
        }

        if (cardLabelValues.length > 0) {
          await db.query(
            `
              INSERT INTO card_labels (id, card_id, label_id, created_at)
              VALUES ${cardLabelValues.join(", ")}
            `,
            cardLabelParams,
          );
        }

        if (cardChecklists && cardChecklists.length > 0) {
          const checklistId = randomUUID();
          await db.query(
            `
              INSERT INTO checklists (id, card_id, title, position, created_at, updated_at)
              VALUES ($1, $2, $3, $4, $5, $6)
            `,
            [
              checklistId,
              cardId,
              "Checklist",
              0,
              new Date().toISOString(),
              new Date().toISOString(),
            ],
          );

          let checklistPosition = 0;
          const checklistValues: string[] = [];
          const checklistParams: Array<string | number | boolean> = [];
          let checklistIndex = 1;
          for (const item of cardChecklists) {
            checklistValues.push(
              `($${checklistIndex}, $${checklistIndex + 1}, $${checklistIndex + 2}, $${checklistIndex + 3}, $${checklistIndex + 4}, $${checklistIndex + 5}, $${checklistIndex + 6})`,
            );
            checklistParams.push(
              randomUUID(),
              checklistId,
              item,
              false,
              checklistPosition,
              cardNow,
              cardNow,
            );
            checklistIndex += 7;
            checklistPosition += 1;
          }
          if (checklistValues.length > 0) {
            await db.query(
              `
                INSERT INTO checklist_items (
                  id,
                  checklist_id,
                  title,
                  is_done,
                  position,
                  created_at,
                  updated_at
                ) VALUES ${checklistValues.join(", ")}
              `,
              checklistParams,
            );
          }
        }

        const assigneeIds = new Set<string>();
        const assignments = (cardAssignments ?? []) as CardAssignment[];
        const normalizedAssignments: CardAssignment[] = assignments.map((assignment) =>
          assignment.kind ? assignment : { ...assignment, kind: "person" },
        );

        if (normalizedAssignments.some((assignment) => assignment.kind === "role")) {
          metadata.assignmentRoles = normalizedAssignments
            .filter((assignment) => assignment.kind === "role")
            .map((assignment) => ({
              role: assignment.role ?? "member",
              quantity: assignment.quantity ?? 1,
            }));
        }
        const assigneeValues: string[] = [];
        const assigneeParams: Array<string | number> = [];
        let assigneeIndex = 1;

        for (const assignment of normalizedAssignments) {
          if (assignment.kind !== "person" || !assignment.userId) continue;
          const userId = userIdMap.get(assignment.userId);
          if (!userId || assigneeIds.has(userId)) continue;
          assigneeIds.add(userId);
          assigneeValues.push(
            `($${assigneeIndex}, $${assigneeIndex + 1}, $${assigneeIndex + 2}, $${assigneeIndex + 3}, $${assigneeIndex + 4})`,
          );
          assigneeParams.push(
            randomUUID(),
            cardId,
            userId,
            assignment.role ?? "executor",
            cardNow,
          );
          assigneeIndex += 5;
        }

        if (assigneeValues.length > 0) {
          await db.query(
            `
              INSERT INTO card_assignees (id, card_id, user_id, role, assigned_at)
              VALUES ${assigneeValues.join(", ")}
            `,
            assigneeParams,
          );
        }

        void cardWorkers;

        cardPosition += 1;
      }
    }
  }
};
