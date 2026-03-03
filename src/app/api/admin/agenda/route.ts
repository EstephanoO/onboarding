import { NextResponse } from "next/server";
import { revalidateTag, unstable_cache } from "next/cache";
import { sql, eq, desc, asc, and } from "drizzle-orm";
import { db } from "@/src/db/drizzle";
import {
  boards,
  cards,
  lists,
  cardAssignees,
  cardLabels,
  labels,
  users,
  clientWorkers,
  clients,
} from "@/src/db/schema";
import {
  mapAgendaKindFromUi,
  mapAgendaKindToUi,
} from "@/src/onboarding/services/agenda-kind";
import type { TaskAssignment } from "@/src/db/agenda/types";

const mapStatusToUi = (value: string | null) => {
  if (value === "doing") return "in_progress";
  if (value === "blocked") return "blocked";
  if (value === "done") return "done";
  if (value === "archived") return "overdue";
  return "planned";
};

const mapStatusFromUi = (value: string | null) => {
  if (value === "in_progress") return "doing";
  if (value === "blocked") return "blocked";
  if (value === "done") return "done";
  if (value === "overdue") return "archived";
  return "todo";
};

const mapPriorityToUi = (value: number | null) => {
  if (value === 0) return "p0";
  if (value === 1) return "p1";
  if (value === 3) return "p3";
  return "p2";
};

const mapPriorityFromUi = (value?: string | null) => {
  if (value === "p0") return 0;
  if (value === "p1") return 1;
  if (value === "p3") return 3;
  return 2;
};

const buildAgendaBoard = async (clientId: string) => {
  const board = await db.query.boards.findFirst({
    where: eq(boards.clientId, clientId),
    orderBy: (boards, { desc }) => desc(boards.createdAt),
    with: {
      lists: {
        orderBy: (lists, { asc }) => asc(lists.position),
        with: {
          cards: {
            orderBy: (cards, { asc }) => asc(cards.position),
            with: {
              assignees: {
                with: { user: true },
              },
              labels: {
                with: { label: true },
              },
              checklists: {
                with: { items: true },
              },
            },
          },
        },
      },
    },
  });

  if (!board) return null;

  const toIso = (value?: Date | null) => (value ? value.toISOString() : null);

  return {
    id: board.id,
    name: board.name,
    type: board.type,
    lists: board.lists.map((list) => ({
      id: list.id,
      name: list.name,
      position: list.position,
      cards: list.cards.map((card) => {
        const metadata = (card.metadata ?? {}) as Record<string, unknown>;
        const cardLinks = (metadata.links as string[] | undefined) ?? [];
        const cardTags = (metadata.tags as string[] | undefined) ?? [];
        const cardObjective = (metadata.objective as string | undefined) ?? null;
        const cardImpact = (metadata.impact as string | undefined) ?? null;
        const cardLocation = (metadata.location as string | undefined) ?? null;
        const cardChannel = (metadata.channel as string | undefined) ?? null;
        const cardEndAt = (metadata.endAt as string | undefined) ?? null;
        const cardAssignments = (metadata.assignments as TaskAssignment[] | undefined) ?? [];
        const assignmentRoles =
          (metadata.assignmentRoles as Array<{ role: string; quantity: number }> | undefined) ?? [];
        const normalizedAssignments = cardAssignments.length
          ? cardAssignments
          : assignmentRoles.map((assignment) => ({
              kind: "role",
              role: assignment.role,
              quantity: assignment.quantity,
            }));
        const checklistItems = card.checklists.flatMap((checklist) =>
          checklist.items.map((item) => ({
            id: item.id,
            title: item.title,
            done: item.isDone,
          })),
        );

        return {
          id: card.id,
          title: card.title,
          date: toIso(card.startAt ?? card.dueAt),
          startAt: toIso(card.startAt),
          endAt: cardEndAt,
          dueAt: toIso(card.dueAt),
          objective: cardObjective ?? card.content ?? null,
          location: cardLocation,
          channel: cardChannel,
          impact: cardImpact ?? "operativo",
          priority: mapPriorityToUi(card.priority),
          status: mapStatusToUi(card.status),
          ownerId: null,
          labels: card.labels.map((cardLabel) => cardLabel.label.name),
          tags: cardTags,
          checklist: checklistItems,
          links: cardLinks,
          workers: card.assignees.map((assignee) => assignee.user.name),
          workerIds: card.assignees.map((assignee) => assignee.user.id),
          kind: mapAgendaKindToUi(card.kind),
          assignments: normalizedAssignments,
        };
      }),
    })),
  };
};

const buildOperators = async (clientId: string) => {
  const members = await db
    .select({ id: users.id, name: users.name })
    .from(clientWorkers)
    .innerJoin(users, eq(users.id, clientWorkers.userId))
    .where(eq(clientWorkers.clientId, clientId))
    .orderBy(asc(users.name));

  return members.map((member) => ({ id: member.id, name: member.name }));
};

const getAgendaBoard = (clientId: string) =>
  unstable_cache(() => buildAgendaBoard(clientId), ["admin-agenda", clientId], {
    revalidate: 15,
    tags: ["admin-agenda", `admin-agenda:${clientId}`],
  })();

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  let clientId = searchParams.get("clientId");

  if (!clientId) {
    const clientResult = await db
      .select({ id: clients.id })
      .from(clients)
      .orderBy(desc(clients.updatedAt))
      .limit(1);
    clientId = clientResult[0]?.id ?? null;
  }

  if (!clientId) {
    return NextResponse.json(
      { board: null, operators: [] },
      { headers: { "Cache-Control": "private, max-age=0, no-store" } },
    );
  }

  const board = await getAgendaBoard(clientId);
  const operators = await buildOperators(clientId);

  return NextResponse.json(
    { board, operators },
    {
      headers: {
        "Cache-Control": "private, max-age=15, stale-while-revalidate=30",
      },
    },
  );
}

export async function POST(request: Request) {
  const payload = (await request.json()) as {
    listId: string;
    title: string;
    dueAt?: string | null;
    startAt?: string | null;
    endAt?: string | null;
    kind?: string | null;
    labels?: string[];
    workerNames?: string[];
    workerIds?: string[];
    objective?: string | null;
    location?: string | null;
    channel?: string | null;
    impact?: "crisis" | "estrategico" | "operativo" | "bajo";
    priority?: "p0" | "p1" | "p2" | "p3";
    status?: "draft" | "planned" | "in_progress" | "blocked" | "done" | "overdue";
    ownerId?: string | null;
    tags?: string[];
    checklist?: Array<Record<string, unknown>>;
    links?: string[];
  };
  const cardId = crypto.randomUUID();
  const kind = mapAgendaKindFromUi(payload.kind ?? null);

  const list = await db.query.lists.findFirst({
    where: eq(lists.id, payload.listId),
    with: { board: true },
  });
  const clientId = list?.board?.clientId ?? null;
  const organizationId = list?.board?.organizationId ?? null;

  if (!list?.boardId || !clientId || !organizationId) {
    return NextResponse.json(
      { error: "invalid_list" },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const positionResult = await db
    .select({ nextPos: sql<number>`coalesce(max(${cards.position}), -1) + 1` })
    .from(cards)
    .where(eq(cards.listId, payload.listId));
  const nextPosition = Number(positionResult[0]?.nextPos ?? 0);

  const metadata = {
    impact: payload.impact ?? "operativo",
    objective: payload.objective ?? null,
    location: payload.location ?? null,
    channel: payload.channel ?? null,
    links: payload.links ?? [],
    tags: payload.tags ?? [],
    endAt: payload.endAt ?? null,
  };

  await db.insert(cards).values({
    id: cardId,
    organizationId,
    clientId,
    listId: payload.listId,
    title: payload.title,
    content: payload.objective ?? null,
    dueAt: payload.dueAt ? new Date(payload.dueAt) : null,
    startAt: payload.startAt ? new Date(payload.startAt) : null,
    kind,
    status: mapStatusFromUi(payload.status ?? null),
    priority: mapPriorityFromUi(payload.priority ?? null),
    position: nextPosition,
    metadata,
  });

  for (const labelName of payload.labels ?? []) {
    const existingLabel = await db.query.labels.findFirst({
      where: and(
        eq(labels.organizationId, organizationId),
        eq(labels.name, labelName),
      ),
    });
    const labelId = existingLabel?.id ?? crypto.randomUUID();
    if (!existingLabel) {
      await db.insert(labels).values({
        id: labelId,
        organizationId,
        name: labelName,
      });
    }
    await db.insert(cardLabels).values({
      id: crypto.randomUUID(),
      cardId,
      labelId,
    });
  }

  const workerIds = payload.workerIds ?? [];
  const names = payload.workerNames ?? [];
  const members = await db
    .select({ id: users.id, name: users.name })
    .from(clientWorkers)
    .innerJoin(users, eq(users.id, clientWorkers.userId))
    .where(eq(clientWorkers.clientId, clientId));

  const memberMap = new Map<string, string>();
  const nameMap = new Map<string, string>();
  members.forEach((row) => {
    memberMap.set(row.id, row.id);
    nameMap.set(row.name, row.id);
  });

  const resolvedWorkerIds = new Set<string>();
  workerIds.forEach((id) => {
    if (memberMap.has(id)) {
      resolvedWorkerIds.add(id);
    }
  });
  names.forEach((name) => {
    const id = nameMap.get(name);
    if (id) resolvedWorkerIds.add(id);
  });

  for (const userId of resolvedWorkerIds) {
    await db.insert(cardAssignees).values({
      id: crypto.randomUUID(),
      cardId,
      userId,
      role: "executor",
      assignedAt: new Date(),
    });
  }

  revalidateTag(`admin-agenda:${clientId}`, "default");

  return NextResponse.json(
    { ok: true, id: cardId },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function PATCH(request: Request) {
  const payload = (await request.json()) as {
    id: string;
    title?: string;
    dueAt?: string | null;
    startAt?: string | null;
    endAt?: string | null;
    objective?: string | null;
    impact?: "crisis" | "estrategico" | "operativo" | "bajo";
    priority?: "p0" | "p1" | "p2" | "p3";
    status?: "draft" | "planned" | "in_progress" | "blocked" | "done" | "overdue";
    labels?: string[];
    tags?: string[];
    links?: string[];
  };

  if (!payload.id) {
    return NextResponse.json(
      { error: "missing_id" },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const card = await db.query.cards.findFirst({
    where: eq(cards.id, payload.id),
  });

  if (!card) {
    return NextResponse.json(
      { error: "not_found" },
      { status: 404, headers: { "Cache-Control": "no-store" } },
    );
  }

  const existingMetadata = (card.metadata ?? {}) as Record<string, unknown>;
  const metadata = {
    ...existingMetadata,
    impact: payload.impact ?? existingMetadata.impact ?? "operativo",
    objective: payload.objective ?? existingMetadata.objective ?? null,
    tags: payload.tags ?? (existingMetadata.tags as string[] | undefined) ?? [],
    links: payload.links ?? (existingMetadata.links as string[] | undefined) ?? [],
    endAt: payload.endAt ?? existingMetadata.endAt ?? null,
  };

  const toDate = (value?: string | null) => (value ? new Date(value) : null);

  await db
    .update(cards)
    .set({
      title: payload.title ?? card.title,
      content: payload.objective ?? card.content,
      dueAt: payload.dueAt === undefined ? card.dueAt : toDate(payload.dueAt),
      startAt: payload.startAt === undefined ? card.startAt : toDate(payload.startAt),
      status: payload.status ? mapStatusFromUi(payload.status) : card.status,
      priority: payload.priority ? mapPriorityFromUi(payload.priority) : card.priority,
      metadata,
    })
    .where(eq(cards.id, payload.id));

  if (payload.labels) {
    await db.delete(cardLabels).where(eq(cardLabels.cardId, payload.id));
    for (const labelName of payload.labels) {
      const existingLabel = await db.query.labels.findFirst({
        where: and(
          eq(labels.organizationId, card.organizationId),
          eq(labels.name, labelName),
        ),
      });
      const labelId = existingLabel?.id ?? crypto.randomUUID();
      if (!existingLabel) {
        await db.insert(labels).values({
          id: labelId,
          organizationId: card.organizationId,
          name: labelName,
        });
      }
      await db.insert(cardLabels).values({
        id: crypto.randomUUID(),
        cardId: payload.id,
        labelId,
      });
    }
  }

  revalidateTag(`admin-agenda:${card.clientId}`, "default");

  return NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const idFromQuery = searchParams.get("id");
  const body = idFromQuery ? null : ((await request.json()) as { id?: string });
  const cardId = idFromQuery ?? body?.id ?? null;

  if (!cardId) {
    return NextResponse.json(
      { error: "missing_id" },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const card = await db.query.cards.findFirst({
    where: eq(cards.id, cardId),
  });

  if (!card) {
    return NextResponse.json(
      { error: "not_found" },
      { status: 404, headers: { "Cache-Control": "no-store" } },
    );
  }

  await db.delete(cards).where(eq(cards.id, cardId));

  revalidateTag(`admin-agenda:${card.clientId}`, "default");

  return NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } },
  );
}
