"use client";

import { useEffect, useRef } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import type { CalendarApi, EventContentArg, EventInput } from "@fullcalendar/core";
import type { TaskBoard, TaskKind } from "@/src/db/agenda/storage";
import type { TaskAssignment } from "@/src/db/agenda/types";

type ViewMode = "dia" | "semana" | "mes";

export type TaskEventData = {
  id: string;
  title: string;
  date: string;
  startAt?: string | null;
  endAt?: string | null;
  dueAt?: string | null;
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
  assignments?: TaskAssignment[];
  listName: string;
  labels: string[];
  workers: string[];
  kind: TaskKind;
};

type FullCalendarPanelProps = {
  viewMode: ViewMode;
  board: TaskBoard;
  onEventClick?: (task: TaskEventData) => void;
  onApiReady?: (api: CalendarApi) => void;
  onRangeChange?: (label: string) => void;
};

const viewMap: Record<ViewMode, "dayGridMonth" | "timeGridWeek" | "timeGridDay"> = {
  dia: "timeGridDay",
  semana: "timeGridWeek",
  mes: "dayGridMonth",
};

export function FullCalendarPanel({
  viewMode,
  board,
  onEventClick,
  onApiReady,
  onRangeChange,
}: FullCalendarPanelProps) {
  const calendarRef = useRef<FullCalendar | null>(null);
  const { events, initialDate } = buildCalendarData(board);

  useEffect(() => {
    const api = calendarRef.current?.getApi();
    if (api) {
      api.changeView(viewMap[viewMode]);
    }
  }, [viewMode]);

  useEffect(() => {
    const api = calendarRef.current?.getApi();
    if (api && onApiReady) {
      onApiReady(api);
    }
  }, [onApiReady]);

  useEffect(() => {
    const api = calendarRef.current?.getApi();
    if (!api || !onRangeChange) return;

    const formatter = new Intl.DateTimeFormat("es-PE", {
      day: "2-digit",
      month: "short",
    });

    const updateLabel = () => {
      const view = api.view;
      const start = formatter.format(view.activeStart);
      const end = formatter.format(new Date(view.activeEnd.getTime() - 86400000));
      onRangeChange(`${start} - ${end}`);
    };

    updateLabel();
    api.on("datesSet", updateLabel);

    return () => {
      api.off("datesSet", updateLabel);
    };
  }, [onRangeChange]);

  return (
    <section className="agenda-fullcalendar rounded-2xl border border-border/80 bg-card/70 p-4 shadow-[0_18px_36px_rgba(0,0,0,0.45)]">
      <FullCalendar
        ref={calendarRef}
        plugins={[dayGridPlugin, timeGridPlugin]}
        initialView={viewMap[viewMode]}
        initialDate={initialDate}
        locale="es"
        headerToolbar={false}
        height="auto"
        nowIndicator
        allDaySlot={false}
        slotMinTime="07:00:00"
        slotMaxTime="21:00:00"
        dayMaxEventRows={2}
        eventMaxStack={2}
        events={events}
        eventContent={renderEventContent}
        eventBackgroundColor="var(--calendar-event-bg)"
        eventBorderColor="var(--calendar-event-border)"
        eventTextColor="var(--color-foreground)"
        eventDisplay="block"
        slotEventOverlap={false}
        moreLinkContent={(args) => `+${args.num} MAS`}
        weekends={false}
        dayHeaderFormat={{ weekday: "short", day: "numeric" }}
        eventTimeFormat={{ hour: "2-digit", minute: "2-digit", hour12: false }}
        eventDidMount={(info) => {
          const element = info.el as HTMLElement | null;
          if (!element) return;
          const isCompact = info.view.type.startsWith("timeGrid");
          element.classList.toggle("agenda-event-compact", isCompact);
          const details = [
            info.event.title,
            (info.event.extendedProps?.listName as string | undefined) ?? "",
            ((info.event.extendedProps?.labels as string[] | undefined) ?? []).join(", "),
            ((info.event.extendedProps?.workers as string[] | undefined) ?? []).join(", "),
          ]
            .map((value) => value.trim())
            .filter(Boolean)
            .join(" · ");
          element.title = details;
        }}
        eventClick={(info) => {
          if (!onEventClick) return;
          const listName =
            (info.event.extendedProps?.listName as string | undefined) ?? "";
          const labels =
            (info.event.extendedProps?.labels as string[] | undefined) ?? [];
          const workers =
            (info.event.extendedProps?.workers as string[] | undefined) ?? [];
          const date =
            (info.event.extendedProps?.date as string | undefined) ??
            info.event.startStr;
          const startAt =
            (info.event.extendedProps?.startAt as string | undefined) ?? null;
          const endAt =
            (info.event.extendedProps?.endAt as string | undefined) ?? null;
          const dueAt =
            (info.event.extendedProps?.dueAt as string | undefined) ?? null;
          const objective =
            (info.event.extendedProps?.objective as string | undefined) ?? null;
          const location =
            (info.event.extendedProps?.location as string | undefined) ?? null;
          const channel =
            (info.event.extendedProps?.channel as string | undefined) ?? null;
          const impact =
            (info.event.extendedProps?.impact as TaskEventData["impact"]) ?? undefined;
          const priority =
            (info.event.extendedProps?.priority as TaskEventData["priority"]) ?? undefined;
          const status =
            (info.event.extendedProps?.status as TaskEventData["status"]) ?? undefined;
          const ownerId =
            (info.event.extendedProps?.ownerId as string | undefined) ?? null;
          const tags =
            (info.event.extendedProps?.tags as string[] | undefined) ?? [];
          const checklist =
            (info.event.extendedProps?.checklist as Array<Record<string, unknown>> | undefined) ?? [];
          const links =
            (info.event.extendedProps?.links as string[] | undefined) ?? [];
          const assignments =
            (info.event.extendedProps?.assignments as TaskAssignment[] | undefined) ?? [];
          const kind =
            (info.event.extendedProps?.kind as TaskKind | undefined) ?? "tarea";

          onEventClick({
            id: info.event.id,
            title: info.event.title,
            date,
            startAt,
            endAt,
            dueAt,
            objective,
            location,
            channel,
            impact,
            priority,
            status,
            ownerId,
            tags,
            checklist,
            links,
            assignments,
            listName,
            labels,
            workers,
            kind,
          });
        }}
        views={{
          dayGridMonth: { dayMaxEventRows: 2 },
          timeGridWeek: {
            dayHeaderFormat: { weekday: "short", day: "numeric" },
            slotLabelFormat: { hour: "2-digit", minute: "2-digit", hour12: false },
          },
          timeGridDay: {
            dayHeaderFormat: { weekday: "long", day: "numeric" },
            slotLabelFormat: { hour: "2-digit", minute: "2-digit", hour12: false },
          },
        }}
      />
    </section>
  );
}

function buildCalendarData(board: TaskBoard) {
  const lists = board.lists ?? [];

  const mapped = lists.flatMap<EventInput>((list) =>
    (list.cards ?? [])
      .filter((card) => Boolean(card.date ?? card.startAt ?? card.dueAt))
      .map((card, index) => {
        const date = card.startAt ?? card.dueAt ?? card.date ?? "";
        const parsedDate = new Date(date);
        if (Number.isNaN(parsedDate.getTime())) {
          return null;
        }
        const isAllDay = date.length <= 10;

        const title =
          card.title.length > 64
            ? `${card.title.slice(0, 61)}...`
            : card.title;

        return {
          id: card.id ? `${card.id}` : `${list.name}-${index}`,
          title,
          start: date,
          allDay: isAllDay,
          classNames: ["agenda-event", `agenda-event-${card.kind}`],
          extendedProps: {
            listName: list.name,
            labels: card.labels ?? [],
            workers: card.workers ?? [],
            kind: card.kind,
            date,
            startAt: card.startAt ?? null,
            endAt: card.endAt ?? null,
            dueAt: card.dueAt ?? null,
            objective: card.objective ?? null,
            location: card.location ?? null,
            channel: card.channel ?? null,
            impact: card.impact ?? null,
            priority: card.priority ?? null,
            status: card.status ?? null,
            ownerId: card.ownerId ?? null,
            tags: card.tags ?? [],
            checklist: card.checklist ?? [],
            links: card.links ?? [],
            assignments: card.assignments ?? [],
          },
        };
      })
      .filter(Boolean) as EventInput[],
  );

  const sorted = [...mapped].sort((a, b) => {
    const aTime = new Date(a.start as string).getTime();
    const bTime = new Date(b.start as string).getTime();
    return aTime - bTime;
  });

  return {
    events: sorted,
    initialDate: sorted[0]?.start,
  };
}

function renderEventContent(eventInfo: EventContentArg) {
  const listName = (eventInfo.event.extendedProps?.listName as string | undefined) ?? "";
  const labels = (eventInfo.event.extendedProps?.labels as string[] | undefined) ?? [];
  const workers = (eventInfo.event.extendedProps?.workers as string[] | undefined) ?? [];
  const assignments =
    (eventInfo.event.extendedProps?.assignments as TaskAssignment[] | undefined) ?? [];
  const status = (eventInfo.event.extendedProps?.status as TaskEventData["status"]) ?? undefined;
  const impact = (eventInfo.event.extendedProps?.impact as TaskEventData["impact"]) ?? undefined;
  const isMonthView = eventInfo.view.type.startsWith("dayGrid");
  const isTimeGrid = eventInfo.view.type.startsWith("timeGrid");
  const timeText = eventInfo.timeText ? eventInfo.timeText.trim() : "";
  const now = new Date();
  const start = eventInfo.event.start;
  const resolvedStatus = resolveStatus(status, labels, start, now);
  const statusClass = resolvedStatus.toLowerCase().replace(" ", "-");
  const resolvedImpact = resolveImpact(impact, labels, resolvedStatus);
  const primaryWorker = workers[0] ?? "";
  const roleLabels = labels
    .map((label) => label.trim())
    .filter((label) => Boolean(label))
    .filter((label) => !isSystemLabel(label));
  const roleSummary = summarizeAssignments(assignments, workers);
  const displayRoles: Array<{ label: string; count: number }> = roleSummary.length
    ? roleSummary.slice(0, isMonthView ? 1 : 2)
    : roleLabels.slice(0, isMonthView ? 1 : 2).map((label) => ({
        label: label.toUpperCase(),
        count: 1,
      }));

  return (
    <div className={`agenda-event-card ${isTimeGrid ? "agenda-event-card-compact" : ""}`}>
      <span className={`agenda-event-impact agenda-event-impact-${resolvedImpact}`} />
      <div className="agenda-event-body">
        <div className="agenda-event-header">
          <div className="agenda-event-heading">
            {listName ? <span className="agenda-event-candidate">{listName}</span> : null}
            <span className="agenda-event-text">{eventInfo.event.title}</span>
          </div>
          <span className={`agenda-event-status agenda-event-status-${statusClass}`}>
            {resolvedStatus}
          </span>
        </div>
        <div className="agenda-event-footer">
          <div className="agenda-event-chips">
            {displayRoles.map((role) => (
              <span key={`${role.label}-${role.count}`} className="agenda-event-chip">
                {role.label} x{role.count}
              </span>
            ))}
          </div>
          <div className="agenda-event-meta-inline">
            {timeText ? <span className="agenda-event-time">{timeText}</span> : null}
            {primaryWorker ? (
              <span className="agenda-event-avatar" title={primaryWorker}>
                {getInitials(primaryWorker)}
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function resolveStatus(
  status: TaskEventData["status"] | undefined,
  labels: string[],
  start: Date | null,
  now: Date,
) {
  if (status === "done") return "CERRADA";
  if (status === "in_progress") return "EN CURSO";
  if (status === "blocked" || status === "overdue") return "ATRASADA";
  if (status === "planned" || status === "draft") return "PROXIMA";
  const lowered = labels.map((label) => label.toLowerCase());
  if (lowered.some((label) => label.includes("cerr"))) return "CERRADA";
  if (lowered.some((label) => label.includes("curso"))) return "EN CURSO";
  if (lowered.some((label) => label.includes("atras"))) return "ATRASADA";
  if (start && start < now) return "ATRASADA";
  return "PROXIMA";
}

function resolveImpact(
  impact: TaskEventData["impact"] | undefined,
  labels: string[],
  status: string,
) {
  if (status === "CERRADA") return "cerrado";
  if (impact) return impact;
  const lowered = labels.map((label) => label.toLowerCase());
  if (lowered.some((label) => label.includes("crisis"))) return "crisis";
  if (lowered.some((label) => label.includes("estrateg"))) return "estrategico";
  if (lowered.some((label) => label.includes("operativ"))) return "operativo";
  if (lowered.some((label) => label.includes("bajo"))) return "bajo";
  return "bajo";
}

function isSystemLabel(label: string) {
  const lowered = label.toLowerCase();
  return (
    lowered.includes("crisis") ||
    lowered.includes("estrateg") ||
    lowered.includes("operativ") ||
    lowered.includes("cerr") ||
    lowered.includes("curso") ||
    lowered.includes("atras")
  );
}

function getInitials(value: string) {
  const parts = value.trim().split(" ").filter(Boolean);
  if (!parts.length) return "";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

function summarizeAssignments(assignments: TaskAssignment[], workers: string[]) {
  const roleMap = new Map<string, number>();
  const personCount = assignments.filter((assignment) => assignment.kind === "person").length;

  assignments.forEach((assignment) => {
    if (assignment.kind === "role") {
      const key = assignment.role;
      roleMap.set(key, (roleMap.get(key) ?? 0) + assignment.quantity);
    }
  });

  if (!roleMap.size && personCount) {
    roleMap.set("equipo", personCount);
  }

  if (!roleMap.size && workers.length) {
    roleMap.set("equipo", workers.length);
  }

  return Array.from(roleMap.entries()).map(([label, count]) => ({
    label: label.toUpperCase(),
    count,
  }));
}
