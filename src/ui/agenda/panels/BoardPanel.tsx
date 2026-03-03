"use client";

import type { TaskEventData } from "@/src/ui/agenda/panels/FullCalendarPanel";
import type { TaskBoard } from "@/src/db/agenda/storage";
import { cn } from "@/src/ui/cn";
import {
  labelAccent,
  labelMutedTight,
  panelColumn,
  panelSurface,
  pillAmberSoft,
  pillBlueSoft,
  surfaceInsetStrong,
} from "@/src/ui/tokens";

type BoardPanelProps = {
  board: TaskBoard;
  onSelect?: (task: TaskEventData) => void;
};

const formatDate = (value?: string | null) => {
  if (!value) return "Sin fecha";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
  });
};

export function BoardPanel({ board, onSelect }: BoardPanelProps) {
  const lists = board.lists ?? [];

  return (
    <section className={cn(panelSurface, "p-4 shadow-[0_18px_36px_rgba(0,0,0,0.45)]")}>
      <div className="flex gap-4 overflow-x-auto pb-2">
        {lists.map((list) => (
          <div
            key={list.name}
            className={cn("min-w-[260px] flex-1 px-4 py-3", panelColumn)}
          >
            <p className={labelAccent}>
              {list.name}
            </p>
            <div className="mt-3 space-y-3">
              {(list.cards ?? []).map((card, index) => {
                const labels = card.labels ?? [];
                const workers = card.workers ?? [];
                const date = card.date ?? "";
                const cardId = card.id ?? `${list.name}-${index}`;
                const kindLabel =
                  card.kind === "tarea"
                    ? "Tarea"
                    : card.kind === "reunion"
                      ? "Reunion"
                      : "Evento";

                return (
                  <button
                    key={cardId}
                    type="button"
                    onClick={() =>
                      onSelect?.({
                        id: cardId,
                        title: card.title,
                        date: date || "",
                        startAt: card.startAt ?? null,
                        endAt: card.endAt ?? null,
                        dueAt: card.dueAt ?? null,
                        objective: card.objective ?? null,
                        location: card.location ?? null,
                        channel: card.channel ?? null,
                        impact: card.impact ?? undefined,
                        priority: card.priority ?? undefined,
                        status: card.status ?? undefined,
                        ownerId: card.ownerId ?? null,
                        tags: card.tags ?? [],
                        checklist: card.checklist ?? [],
                        links: (card.links ?? []).map((item) =>
                          typeof item === "string" ? item : item.url ?? "",
                        ),
                        assignments: card.assignments ?? [],
                        listName: list.name,
                        labels,
                        workers,
                        kind: card.kind,
                      })
                    }
                    className={cn(
                      "w-full px-3 py-2 text-left transition hover:border-accent-blue/40",
                      surfaceInsetStrong,
                    )}
                  >
                    <p className="text-sm font-semibold text-foreground">
                      {card.title}
                    </p>
                    <div className={cn("mt-2 flex flex-wrap items-center justify-between gap-2", labelMutedTight)}>
                      <span className="text-muted-foreground">{formatDate(card.date)}</span>
                      <div className="flex items-center gap-2">
                        <span className={cn(pillAmberSoft, "px-2 py-1")}>
                          {kindLabel}
                        </span>
                        <span className={cn(pillBlueSoft, "px-2 py-1")}>
                          {workers.length ? `${workers.length} resp.` : "Sin responsable"}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
