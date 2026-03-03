"use client";

import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CalendarApi } from "@fullcalendar/core";
import type { TaskBoard, TaskKind } from "@/src/db/agenda/storage";
import type { TaskAssignment, TaskCard } from "@/src/db/agenda/types";
import { cn } from "@/src/ui/cn";
import {
  labelMuted,
  pillAmber,
  surfaceTier2,
} from "@/src/ui/tokens";
import {
  defaultAdminLayoutConfig,
  useAdminLayout,
} from "@/src/ui/admin/AdminLayoutContext";
import { KpiStrip } from "@/src/ui/agenda/blocks/KpiStrip";
import type { TaskEventData } from "@/src/ui/agenda/panels/FullCalendarPanel";
import { useAdminClients } from "@/src/onboarding/admin/hooks/useAdminClients";
import { useAdminAgendaBoard } from "@/src/onboarding/admin/hooks/useAdminAgendaBoard";
import { AgendaBoardSkeleton } from "@/src/ui/agenda/skeletons/AgendaBoardSkeleton";
import { AgendaCalendarSkeleton } from "@/src/ui/agenda/skeletons/AgendaCalendarSkeleton";
import { AgendaSidebarSkeleton } from "@/src/ui/agenda/skeletons/AgendaSidebarSkeleton";

const FullCalendarPanel = lazy(() =>
  import("@/src/ui/agenda/panels/FullCalendarPanel").then((mod) => ({
    default: mod.FullCalendarPanel,
  })),
);

const BoardPanel = lazy(() =>
  import("@/src/ui/agenda/panels/BoardPanel").then((mod) => ({
    default: mod.BoardPanel,
  })),
);

const TodaySidebar = lazy(() =>
  import("@/src/ui/agenda/blocks/TodaySidebar").then((mod) => ({
    default: mod.TodaySidebar,
  })),
);

const AgendaItemDrawer = lazy(() =>
  import("@/src/ui/agenda/drawers/AgendaItemDrawer").then((mod) => ({
    default: mod.AgendaItemDrawer,
  })),
);

const TaskDetailDrawer = lazy(() =>
  import("@/src/ui/agenda/drawers/TaskDetailDrawer").then((mod) => ({
    default: mod.TaskDetailDrawer,
  })),
);

const CreateTaskDrawer = lazy(() =>
  import("@/src/ui/agenda/drawers/CreateTaskDrawer").then((mod) => ({
    default: mod.CreateTaskDrawer,
  })),
);

type KpiTone = "neutral" | "amber" | "blue";

type AgendaTask = {
  id: string;
  title: string;
  date: string;
  listName: string;
  labels: string[];
  workers: string[];
  kind: TaskKind;
  impact: TaskEventData["impact"];
  status: TaskEventData["status"];
  assignments?: TaskCard["assignments"];
};

type SidebarItem = {
  title: string;
  candidate: string;
  time: string;
  kind: TaskKind;
  statusLabel?: string;
  roleSummary: Array<{ label: string; count: number }>;
  task?: AgendaTask;
};

const agendaPresets: Record<TaskKind, { title: string; date: string }> = {
  tarea: {
    title: "Redactar mensaje central",
    date: "2026-01-21T10:00",
  },
  reunion: {
    title: "Reunion de coordinacion",
    date: "2026-01-22T09:30",
  },
  evento: {
    title: "Evento publico",
    date: "2026-01-24T19:00",
  },
};

export function AdminAgendaView() {
  const { activeClient, clients, selectClient } = useAdminClients();
  const { setConfig } = useAdminLayout();
  const [panel, setPanel] = useState<"calendar" | "board">("calendar");
  const [calendarMode, setCalendarMode] = useState<"dia" | "semana" | "mes">(
    "semana",
  );
  const [activeTask, setActiveTask] = useState<TaskEventData | null>(null);
  const calendarApiRef = useRef<CalendarApi | null>(null);
  const [rangeLabel, setRangeLabel] = useState("Semana actual");
  const [createOpen, setCreateOpen] = useState(false);
  const [createMenuOpen, setCreateMenuOpen] = useState(false);
  const [clientMenuOpen, setClientMenuOpen] = useState(false);
  const [createMode, setCreateMode] = useState<TaskKind>("tarea");
  const { board, operators, refresh: refreshBoard } = useAdminAgendaBoard(activeClient?.id);
  const activeClientId = activeClient?.id ?? "";
  const clientLabel = activeClient
    ? `${activeClient.firstName ?? ""} ${activeClient.lastName ?? ""}`.trim()
    : "Todos";
  const [createTitle, setCreateTitle] = useState("Redactar mensaje central");
  const [createDate, setCreateDate] = useState("2026-01-21T10:00");
  const [createList, setCreateList] = useState("Seleccionar lista");
  const [selectedOperators, setSelectedOperators] = useState<string[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [search] = useState("");
  const [activeKpi, setActiveKpi] = useState<string | null>(null);
  const [impactFilter, setImpactFilter] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [roleFilter, setRoleFilter] = useState<string | null>(null);
  const [rangeFilter, setRangeFilter] = useState<string | null>("semana");
  const [impactMenuOpen, setImpactMenuOpen] = useState(false);
  const [statusMenuOpen, setStatusMenuOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [rangeMenuOpen, setRangeMenuOpen] = useState(false);

  const tasks: AgendaTask[] = (board?.lists ?? []).flatMap((list) =>
    (list.cards ?? []).map((card) => {
      const date = resolveTaskDate(card);
      return {
        id: card.id,
        title: card.title,
        date,
        listName: list.name,
        labels: card.labels ?? [],
        workers: card.workers ?? [],
        kind: card.kind,
        impact: resolveImpact(card.impact, card.labels ?? []),
        status: card.status ?? undefined,
        assignments: card.assignments,
      };
    }),
  );

  const firstDatedTask = tasks.find((task) => Boolean(task.date));
  const baseDate = firstDatedTask?.date
    ? new Date(firstDatedTask.date)
    : new Date();
  const todayKey = baseDate.toDateString();

  const filteredTasks = tasks.filter((task) => {
    if (search) {
      const query = search.toLowerCase();
      const matchTitle = task.title.toLowerCase().includes(query);
      const matchList = task.listName.toLowerCase().includes(query);
      if (!matchTitle && !matchList) return false;
    }
    if (impactFilter && task.impact !== impactFilter) return false;
    if (statusFilter && task.status !== statusFilter) return false;
    if (roleFilter) {
      const roleMatch = matchesRole(task, roleFilter);
      if (!roleMatch) return false;
    }
    if (rangeFilter && rangeFilter !== "todo") {
      const date = task.date ? new Date(task.date) : null;
      if (!date) return false;
      if (rangeFilter === "semana") {
        const diff = date.getTime() - baseDate.getTime();
        if (diff < 0 || diff > 7 * 86400000) return false;
      }
      if (rangeFilter === "mes") {
        const diff = date.getTime() - baseDate.getTime();
        if (diff < 0 || diff > 30 * 86400000) return false;
      }
    }
    return true;
  });

  const roleOptions = buildRoleOptions(tasks);
  const impactOptions = ["crisis", "estrategico", "operativo", "bajo"] as const;
  const statusOptions = [
    "draft",
    "planned",
    "in_progress",
    "blocked",
    "done",
    "overdue",
  ] as const;
  const rangeOptions = [
    { value: "semana", label: "Semana" },
    { value: "mes", label: "Mes" },
    { value: "todo", label: "Todo" },
  ] as const;

  const kpis = buildKpis(filteredTasks, baseDate, todayKey);
  const kpiItems = kpis.map((item) => ({
    ...item,
    tone: item.tone as KpiTone,
    active: activeKpi === item.key,
  }));

  const sortedTasks = [...filteredTasks]
    .filter((task) => task.date)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const nowItem = sortedTasks[0]
    ? buildSidebarItem(sortedTasks[0])
    : undefined;
  const nextItems = sortedTasks.slice(1, 4).map((task) => buildSidebarItem(task));
  const criticalItems = sortedTasks
    .filter((task) => task.date && new Date(task.date) < baseDate)
    .slice(0, 3)
    .map((task) => ({
      ...buildSidebarItem(task),
      statusLabel: "Atrasada",
    }));

  const safeBoard: TaskBoard =
    board ?? {
      name: "Agenda",
      type: "content",
      lists: [],
    };

  const filteredBoard: TaskBoard = {
    ...safeBoard,
    lists: safeBoard.lists.map((list) => ({
      ...list,
      cards: (list.cards ?? []).filter((card) => {
        const task = filteredTasks.find((item) => item.id === card.id);
        return Boolean(task);
      }),
    })),
  };

  useEffect(() => {
    if (!board?.lists?.length) {
      setCreateList("Seleccionar lista");
      return;
    }
    setCreateList(board.lists[0]?.id ?? "Seleccionar lista");
  }, [board]);

  useEffect(() => {
    if (!activeClientId) return;
    setSelectedOperators([]);
  }, [activeClientId]);

  const applyPreset = useCallback((mode: TaskKind) => {
    const preset = agendaPresets[mode];
    setCreateTitle(preset.title);
    setCreateDate(preset.date);
  }, []);

  const handleCreateModeChange = useCallback((mode: TaskKind) => {
    setCreateMode(mode);
    applyPreset(mode);
  }, [applyPreset]);

  const openCreateModal = useCallback((mode: TaskKind) => {
    if (isCreating) return;
    setCreateMode(mode);
    setCreateOpen(true);
    setCreateMenuOpen(false);
    applyPreset(mode);
  }, [applyPreset, isCreating]);

  const agendaAction = useMemo(
    () => (
      <div className="relative">
        <button
          type="button"
          onClick={() => setCreateMenuOpen((prev) => !prev)}
          className={cn(
            pillAmber,
            "px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.25em]",
          )}
        >
          + Nueva
        </button>
        {createMenuOpen ? (
          <div className="absolute right-0 mt-2 w-48 rounded-2xl border border-border/80 bg-card/90 p-2 shadow-[0_18px_40px_rgba(0,0,0,0.55)]">
            {([
              { label: "Tarea", value: "tarea" },
              { label: "Reunion", value: "reunion" },
              { label: "Evento", value: "evento" },
            ] as const).map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => openCreateModal(item.value)}
                className="flex w-full items-center justify-between rounded-xl border border-transparent px-3 py-2 text-left text-[11px] uppercase tracking-[0.2em] text-muted-foreground transition hover:border-accent-blue/40 hover:bg-accent-blue/10"
              >
                {item.label}
                <span className="text-xs text-muted-foreground">+</span>
              </button>
            ))}
          </div>
        ) : null}
      </div>
    ),
    [createMenuOpen, openCreateModal],
  );

  useEffect(() => {
    setConfig({
      ...defaultAdminLayoutConfig,
      kicker: "War Room / Operaciones",
      title: "Agenda Hub",
      subtitle: "War Room · Operaciones",
      activeClient,
      enterClientHref: activeClient ? "/dashboard" : undefined,
      frame: false,
      contentClassName: "py-0 -mt-6",
      action: agendaAction,
    });

    return () => setConfig(defaultAdminLayoutConfig);
  }, [activeClient, agendaAction, setConfig]);

  const handleCreate = async () => {
    if (isCreating) return;
    if (!createList || createList === "Seleccionar lista") return;

    setIsCreating(true);
    try {
      await fetch("/api/admin/agenda", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listId: createList,
          title: createTitle,
          dueAt: createDate || null,
          kind: createMode,
          labels: [],
          workerIds: selectedOperators,
        }),
      });
      await refreshBoard();
      setCreateOpen(false);
    } finally {
      setIsCreating(false);
    }
  };

  const handleUpdate = async (payload: {
    id: string;
    title: string;
    dueAt?: string | null;
    objective?: string | null;
    status?: "draft" | "planned" | "in_progress" | "blocked" | "done" | "overdue";
    impact?: "crisis" | "estrategico" | "operativo" | "bajo";
    priority?: "p0" | "p1" | "p2" | "p3";
  }) => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      await fetch("/api/admin/agenda", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      await refreshBoard();
      setActiveTask(null);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (isDeleting) return;
    setIsDeleting(true);
    try {
      await fetch(`/api/admin/agenda?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      await refreshBoard();
      setActiveTask(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleMarkDone = async (taskId?: string) => {
    if (!taskId || isSaving) return;
    setIsSaving(true);
    try {
      await fetch("/api/admin/agenda", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: taskId, status: "done" }),
      });
      await refreshBoard();
    } finally {
      setIsSaving(false);
    }
  };


  return (
    <div className="space-y-4 pb-8">
      <KpiStrip
        items={kpiItems}
        onSelect={(key: string) => setActiveKpi((prev) => (prev === key ? null : key))}
      />

      <section className={cn(surfaceTier2, "px-4 py-3")}> 
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            {([
              { key: "board", label: "Board" },
              { key: "calendar", label: "Calendario" },
              { key: "timeline", label: "Timeline" },
              { key: "lista", label: "Lista" },
            ] as const).map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() =>
                  item.key === "calendar" || item.key === "board" ? setPanel(item.key) : null
                }
                className={cn(
                  "rounded-full border px-3 py-1 text-[10px] uppercase tracking-[0.2em] transition",
                  panel === item.key
                    ? "border-accent-blue/40 bg-accent-blue/10 text-accent-blue"
                    : "border-border/80 text-muted-foreground",
                  item.key === "calendar" || item.key === "board" ? "" : "opacity-50",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[10px]">
            <div className="relative">
              <button
                type="button"
                onClick={() => setClientMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-full border border-border/70 bg-card/70 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition hover:border-accent-blue/40 hover:text-accent-blue"
              >
                <span className="text-muted-foreground">Cliente</span>
                <span className="text-foreground/70">{clientLabel || "Todos"}</span>
                <span className="text-muted-foreground">▾</span>
              </button>
              {clientMenuOpen ? (
                <div className="absolute left-0 top-full z-10 mt-2 w-56 rounded-2xl border border-border/80 bg-card/90 p-2 text-[10px] uppercase tracking-[0.2em] text-foreground/70">
                  {clients.length ? (
                    clients.map((client) => {
                      const label = `${client.firstName ?? ""} ${client.lastName ?? ""}`.trim();
                      return (
                        <button
                          key={client.id}
                          type="button"
                          onClick={() => {
                            selectClient(client);
                            setClientMenuOpen(false);
                          }}
                          className="mt-1 flex w-full items-center justify-between rounded-xl border border-transparent px-3 py-2 text-left transition hover:border-accent-blue/40 hover:bg-accent-blue/10"
                        >
                          {label || "Cliente"}
                          {client.id === activeClient?.id ? (
                            <span className="text-[10px] text-accent-blue">Activo</span>
                          ) : null}
                        </button>
                      );
                    })
                  ) : (
                    <div className="rounded-xl border border-dashed border-border/70 px-3 py-2 text-[10px] text-muted-foreground">
                      Sin clientes.
                    </div>
                  )}
                </div>
              ) : null}
            </div>
            <div className="relative">
              <button
                type="button"
                onClick={() => setImpactMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-full border border-border/70 bg-card/70 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition hover:border-accent-blue/40 hover:text-accent-blue"
              >
                <span className="text-muted-foreground">Impacto</span>
                <span className="text-foreground/70">{impactFilter ?? "Todos"}</span>
                <span className="text-muted-foreground">▾</span>
              </button>
              {impactMenuOpen ? (
                <div className="absolute left-0 top-full z-10 mt-2 w-44 rounded-2xl border border-border/80 bg-card/90 p-2 text-[10px] uppercase tracking-[0.2em] text-foreground/70">
                  <button
                    type="button"
                    onClick={() => {
                      setImpactFilter(null);
                      setImpactMenuOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-xl border border-transparent px-3 py-2 text-left transition hover:border-accent-blue/40 hover:bg-accent-blue/10"
                  >
                    Todos
                  </button>
                  {impactOptions.map((impact) => (
                    <button
                      key={impact}
                      type="button"
                      onClick={() => {
                        setImpactFilter(impact);
                        setImpactMenuOpen(false);
                      }}
                      className="mt-1 flex w-full items-center justify-between rounded-xl border border-transparent px-3 py-2 text-left transition hover:border-accent-blue/40 hover:bg-accent-blue/10"
                    >
                      {impact}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
            <div className="relative">
              <button
                type="button"
                onClick={() => setRoleMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-full border border-border/70 bg-card/70 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition hover:border-accent-blue/40 hover:text-accent-blue"
              >
                <span className="text-muted-foreground">Equipo/Rol</span>
                <span className="text-foreground/70">{roleFilter ?? "Todos"}</span>
                <span className="text-muted-foreground">▾</span>
              </button>
              {roleMenuOpen ? (
                <div className="absolute left-0 top-full z-10 mt-2 w-48 rounded-2xl border border-border/80 bg-card/90 p-2 text-[10px] uppercase tracking-[0.2em] text-foreground/70">
                  <button
                    type="button"
                    onClick={() => {
                      setRoleFilter(null);
                      setRoleMenuOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-xl border border-transparent px-3 py-2 text-left transition hover:border-accent-blue/40 hover:bg-accent-blue/10"
                  >
                    Todos
                  </button>
                  {roleOptions.map((role: string) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => {
                        setRoleFilter(role);
                        setRoleMenuOpen(false);
                      }}
                      className="mt-1 flex w-full items-center justify-between rounded-xl border border-transparent px-3 py-2 text-left transition hover:border-accent-blue/40 hover:bg-accent-blue/10"
                    >
                      {role}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
            <div className="relative">
              <button
                type="button"
                onClick={() => setStatusMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-full border border-border/70 bg-card/70 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition hover:border-accent-blue/40 hover:text-accent-blue"
              >
                <span className="text-muted-foreground">Estado</span>
                <span className="text-foreground/70">{statusFilter ?? "Todos"}</span>
                <span className="text-muted-foreground">▾</span>
              </button>
              {statusMenuOpen ? (
                <div className="absolute left-0 top-full z-10 mt-2 w-48 rounded-2xl border border-border/80 bg-card/90 p-2 text-[10px] uppercase tracking-[0.2em] text-foreground/70">
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter(null);
                      setStatusMenuOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-xl border border-transparent px-3 py-2 text-left transition hover:border-accent-blue/40 hover:bg-accent-blue/10"
                  >
                    Todos
                  </button>
                  {statusOptions.map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => {
                        setStatusFilter(status);
                        setStatusMenuOpen(false);
                      }}
                      className="mt-1 flex w-full items-center justify-between rounded-xl border border-transparent px-3 py-2 text-left transition hover:border-accent-blue/40 hover:bg-accent-blue/10"
                    >
                      {status}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
            <div className="relative">
              <button
                type="button"
                onClick={() => setRangeMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-full border border-border/70 bg-card/70 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition hover:border-accent-blue/40 hover:text-accent-blue"
              >
                <span className="text-muted-foreground">Rango</span>
                <span className="text-foreground/70">
                  {rangeOptions.find((option) => option.value === rangeFilter)?.label ?? "Todos"}
                </span>
                <span className="text-muted-foreground">▾</span>
              </button>
              {rangeMenuOpen ? (
                <div className="absolute left-0 top-full z-10 mt-2 w-36 rounded-2xl border border-border/80 bg-card/90 p-2 text-[10px] uppercase tracking-[0.2em] text-foreground/70">
                  {rangeOptions.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => {
                        setRangeFilter(option.value);
                        setRangeMenuOpen(false);
                      }}
                      className="mt-1 flex w-full items-center justify-between rounded-xl border border-transparent px-3 py-2 text-left transition hover:border-accent-blue/40 hover:bg-accent-blue/10"
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => {
                setImpactFilter(null);
                setRoleFilter(null);
                setStatusFilter(null);
                setRangeFilter("todo");
              }}
              className="rounded-full border border-border/70 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
            >
              Reset
            </button>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 lg:col-span-8">
          <div className={cn(surfaceTier2, "flex flex-wrap items-center justify-between gap-3 px-4 py-2")}>
            <div>
              <p className={labelMuted}>Vista {calendarMode}</p>
              <p className="text-sm font-semibold text-foreground">{rangeLabel}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.25em]">
              <button
                type="button"
                onClick={() => calendarApiRef.current?.prev()}
                className="rounded-full border border-border/80 px-3 py-1 text-muted-foreground"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => calendarApiRef.current?.today()}
                className={cn(pillAmber, "px-3 py-1 text-[10px]")}
              >
                Hoy
              </button>
              <button
                type="button"
                onClick={() => calendarApiRef.current?.next()}
                className="rounded-full border border-border/80 px-3 py-1 text-muted-foreground"
              >
                →
              </button>
              {(["dia", "semana", "mes"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setCalendarMode(mode)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-[10px] transition",
                    calendarMode === mode
                      ? "border-accent-blue/40 bg-accent-blue/10 text-accent-blue"
                      : "border-border/80 text-muted-foreground",
                  )}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {panel === "calendar" ? (
            <div className="mt-3">
              <Suspense fallback={<AgendaCalendarSkeleton />}>
                <FullCalendarPanel
                  board={filteredBoard}
                  viewMode={calendarMode}
                  onEventClick={(task) => setActiveTask(task)}
                  onApiReady={(api) => {
                    calendarApiRef.current = api;
                  }}
                  onRangeChange={setRangeLabel}
                />
              </Suspense>
            </div>
          ) : (
            <div className="mt-3">
              <Suspense fallback={<AgendaBoardSkeleton />}>
                <BoardPanel board={filteredBoard} onSelect={(task) => setActiveTask(task)} />
              </Suspense>
            </div>
          )}
        </div>
        <div className="col-span-12 lg:col-span-4">
          <Suspense fallback={<AgendaSidebarSkeleton />}>
            <TodaySidebar
              nowItem={nowItem}
              upcoming={nextItems}
              critical={criticalItems}
              onCreate={(mode) => openCreateModal(mode)}
              onSelectTask={(task) => task && setActiveTask(task)}
              onMarkDone={(taskId) => handleMarkDone(taskId)}
              isCreating={isCreating}
            />
          </Suspense>
        </div>
      </div>

      <Suspense fallback={null}>
        <AgendaItemDrawer open={false} />
      </Suspense>
      <Suspense fallback={null}>
        <TaskDetailDrawer
          open={Boolean(activeTask)}
          task={activeTask}
          onClose={() => setActiveTask(null)}
          onSave={handleUpdate}
          onDelete={handleDelete}
          isSaving={isSaving}
          isDeleting={isDeleting}
        />
      </Suspense>
      <Suspense fallback={null}>
        <CreateTaskDrawer
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          onCreate={handleCreate}
          isCreating={isCreating}
          mode={createMode}
          setMode={handleCreateModeChange}
          title={createTitle}
          setTitle={setCreateTitle}
          date={createDate}
          setDate={setCreateDate}
          list={createList}
          clients={clients}
          activeClientId={activeClientId || null}
          onSelectClient={(clientId: string) => {
            const nextClient = clients.find((item) => item.id === clientId);
            if (nextClient) selectClient(nextClient);
          }}
          operators={operators}
          selectedOperators={selectedOperators}
          setSelectedOperators={setSelectedOperators}
        />
      </Suspense>
    </div>
  );
}

function resolveTaskDate(card: TaskCard) {
  return card.startAt ?? card.dueAt ?? card.date ?? "";
}

function resolveImpact(
  impact: TaskEventData["impact"] | undefined,
  labels: string[],
): TaskEventData["impact"] {
  if (impact) return impact;
  const lowered = labels.map((label) => label.toLowerCase());
  if (lowered.some((label) => label.includes("crisis"))) return "crisis";
  if (lowered.some((label) => label.includes("estrateg"))) return "estrategico";
  if (lowered.some((label) => label.includes("operativ"))) return "operativo";
  return "bajo";
}

function buildKpis(tasks: AgendaTask[], baseDate: Date, todayKey: string) {
  const todayCount = tasks.filter((task) => {
    if (!task.date) return false;
    return new Date(task.date).toDateString() === todayKey;
  }).length;
  const overdueCount = tasks.filter((task) => {
    if (!task.date) return false;
    return new Date(task.date) < baseDate;
  }).length;
  const upcomingWeek = tasks.filter((task) => {
    if (!task.date) return false;
    const date = new Date(task.date);
    const diff = date.getTime() - baseDate.getTime();
    return diff >= 0 && diff <= 7 * 86400000;
  }).length;

  return [
    { key: "today", label: "Hoy", value: `${todayCount}`, context: "requiere accion", tone: "blue" },
    { key: "pending", label: "Pendientes", value: `${tasks.length}`, context: "en tablero", tone: "neutral" },
    { key: "overdue", label: "Atrasadas", value: `${overdueCount}`, context: "critico", tone: "amber" },
    { key: "week", label: "Semana", value: `${upcomingWeek}`, context: "proximas", tone: "neutral" },
  ];
}

function buildSidebarItem(task: AgendaTask): SidebarItem {
  const date = task.date ? new Date(task.date) : null;
  const timeLabel = date
    ? date.toLocaleTimeString("es-PE", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "Todo el dia";
  const roleSummary = summarizeRoles(task.assignments ?? [], task.workers);
  return {
    title: task.title,
    candidate: task.listName,
    time: timeLabel,
    kind: task.kind,
    roleSummary,
    task,
  };
}

function summarizeRoles(assignments: TaskAssignment[], workers: string[]) {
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

function matchesRole(task: AgendaTask, role: string) {
  const normalized = role.toLowerCase();
  const assignmentRoles = (task.assignments ?? [])
    .filter((assignment) => assignment.kind === "role")
    .map((assignment) => assignment.role.toLowerCase());
  if (assignmentRoles.includes(normalized)) return true;
  const labelMatch = task.labels.some((label) => label.toLowerCase().includes(normalized));
  if (labelMatch) return true;
  const workerMatch = task.workers.some((worker) => worker.toLowerCase().includes(normalized));
  return workerMatch;
}

function buildRoleOptions(tasks: AgendaTask[]) {
  const roles = new Set<string>();
  tasks.forEach((task) => {
    (task.assignments ?? []).forEach((assignment) => {
      if (assignment.kind === "role") {
        roles.add(assignment.role);
      }
    });
  });
  return Array.from(roles.values()).sort((a, b) => a.localeCompare(b));
}
