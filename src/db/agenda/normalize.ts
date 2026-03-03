import { agendaSeedBoard } from "@/src/db/agenda/seed";
import type { TaskBoard, TaskBoardSeed, TaskKind } from "@/src/db/agenda/types";

const fallbackKind: TaskKind = "tarea";

const buildBoardFromSeed = (board: TaskBoardSeed): TaskBoard => ({
  name: board.name,
  type: board.type,
  lists: board.lists.map((list) => ({
    name: list.name,
    cards: (list.cards ?? []).map((card, index) => ({
      id: `${list.name}-${index}`,
      title: card.title,
      date: card.date ?? null,
      dueAt: card.date ?? null,
      startAt: card.date ?? null,
      labels: card.labels ?? [],
      tags: card.tags ?? [],
      objective: card.objective ?? null,
      impact: card.impact ?? "operativo",
      priority: card.priority ?? "p2",
      status: card.status ?? "planned",
      checklist: (card.checklists ?? []).map((item) => ({ label: item })),
      links: card.links ?? [],
      workers: card.workers ?? [],
      kind: card.kind ?? fallbackKind,
      workerIds: card.workerIds ?? [],
    })),
  })),
});

export const defaultAgendaBoard = () => buildBoardFromSeed(agendaSeedBoard);

export const normalizeBoard = (value: unknown): TaskBoard => {
  if (!value || typeof value !== "object") return defaultAgendaBoard();
  const board = value as TaskBoard;
  if (!board.lists) return defaultAgendaBoard();

  return {
    name: board.name ?? agendaSeedBoard.name,
    type: board.type ?? agendaSeedBoard.type,
    lists: board.lists.map((list) => ({
      name: list.name,
      cards: (list.cards ?? []).map((card, index) => ({
        id: card.id ?? `${list.name}-${index}`,
        title: card.title,
        date: card.date ?? null,
        dueAt: card.date ?? null,
        startAt: card.startAt ?? card.date ?? null,
        endAt: card.endAt ?? null,
        objective: card.objective ?? null,
        impact: card.impact ?? "operativo",
        priority: card.priority ?? "p2",
        status: card.status ?? "planned",
        labels: card.labels ?? [],
        tags: card.tags ?? [],
        checklist: card.checklist ?? [],
        links: card.links ?? [],
        workers: card.workers ?? [],
        kind: card.kind ?? fallbackKind,
        workerIds: card.workerIds ?? [],
      })),
    })),
  };
};
