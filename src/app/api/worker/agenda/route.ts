import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/src/db/drizzle";
import {
  cardAssignees,
  cards,
  clients,
  lists,
} from "@/src/db/schema";
import { mapAgendaKindToUi } from "@/src/onboarding/services/agenda-kind";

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

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId");
  if (!userId) {
    return NextResponse.json(
      { items: [] },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const rows = await db
    .select({
      id: cards.id,
      title: cards.title,
      status: cards.status,
      kind: cards.kind,
      priority: cards.priority,
      dueAt: cards.dueAt,
      startAt: cards.startAt,
      metadata: cards.metadata,
      listName: lists.name,
      clientFirstName: clients.firstName,
      clientLastName: clients.lastName,
    })
    .from(cardAssignees)
    .innerJoin(cards, sql`${cardAssignees.cardId} = ${cards.id}`)
    .innerJoin(lists, sql`${cards.listId} = ${lists.id}`)
    .innerJoin(clients, sql`${cards.clientId} = ${clients.id}`)
    .where(sql`${cardAssignees.userId} = ${userId}`)
    .orderBy(sql`${cards.startAt} ASC NULLS LAST, ${cards.dueAt} ASC NULLS LAST`);

  const items = rows.map((row) => {
    const metadata = (row.metadata ?? {}) as Record<string, unknown>;
    const impact = (metadata.impact as string | undefined) ?? "operativo";
    return {
      id: row.id,
      title: row.title,
      clientName: `${row.clientFirstName} ${row.clientLastName}`.trim(),
      listName: row.listName,
      status: mapStatusToUi(row.status),
      impact: impact === "crisis" || impact === "estrategico" || impact === "bajo"
        ? impact
        : "operativo",
      priority: mapPriorityToUi(row.priority),
      kind: mapAgendaKindToUi(row.kind),
      dueAt: row.dueAt ? row.dueAt.toISOString() : null,
      startAt: row.startAt ? row.startAt.toISOString() : null,
    };
  });

  return NextResponse.json(
    { items },
    { headers: { "Cache-Control": "private, max-age=10, stale-while-revalidate=20" } },
  );
}

export async function PATCH(request: Request) {
  const payload = (await request.json()) as {
    id: string;
    status?: "draft" | "planned" | "in_progress" | "blocked" | "done" | "overdue";
  };

  if (!payload.id) {
    return NextResponse.json(
      { error: "missing_id" },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  await db
    .update(cards)
    .set({ status: mapStatusFromUi(payload.status ?? null) })
    .where(sql`${cards.id} = ${payload.id}`);

  return NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } },
  );
}
