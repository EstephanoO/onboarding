"use client";

import { useEffect, useState } from "react";
import { cn } from "@/src/ui/cn";
import type { TaskAssignment } from "@/src/db/agenda/types";
import {
  labelMuted,
  labelMutedTight,
  pillAmberSoft,
  pillBlueSoft,
} from "@/src/ui/tokens";

type TaskDetailDrawerProps = {
  open: boolean;
  task?: {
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
    kind: "tarea" | "reunion" | "evento";
  } | null;
  onClose: () => void;
  onSave?: (payload: {
    id: string;
    title: string;
    dueAt?: string | null;
    startAt?: string | null;
    endAt?: string | null;
    objective?: string | null;
    status?: "draft" | "planned" | "in_progress" | "blocked" | "done" | "overdue";
    impact?: "crisis" | "estrategico" | "operativo" | "bajo";
    priority?: "p0" | "p1" | "p2" | "p3";
  }) => void;
  onDelete?: (id: string) => void;
  isSaving?: boolean;
  isDeleting?: boolean;
};

type TaskDetail = NonNullable<TaskDetailDrawerProps["task"]>;

const formatDateTime = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getInitials = (value: string) => {
  const parts = value.trim().split(" ").filter(Boolean);
  if (!parts.length) return "";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
};

const resolveStatus = (labels: string[], date: string) => {
  const lowered = labels.map((label) => label.toLowerCase());
  if (lowered.some((label) => label.includes("cerr"))) return "CERRADA";
  if (lowered.some((label) => label.includes("curso"))) return "EN CURSO";
  if (lowered.some((label) => label.includes("atras"))) return "ATRASADA";
  const parsed = new Date(date);
  if (!Number.isNaN(parsed.getTime()) && parsed < new Date()) return "ATRASADA";
  return "PROXIMA";
};

const resolveImpact = (labels: string[]) => {
  const lowered = labels.map((label) => label.toLowerCase());
  if (lowered.some((label) => label.includes("crisis"))) return "CRISIS";
  if (lowered.some((label) => label.includes("estrateg"))) return "ESTRATEGICO";
  if (lowered.some((label) => label.includes("operativ"))) return "OPERATIVO";
  return "OPERATIVO";
};

const resolveStatusLabel = (value: TaskDetail["status"] | undefined) => {
  if (value === "done") return "CERRADA";
  if (value === "in_progress") return "EN CURSO";
  if (value === "blocked" || value === "overdue") return "ATRASADA";
  if (value === "planned" || value === "draft") return "PROXIMA";
  return null;
};

const resolveImpactLabel = (value: TaskDetail["impact"] | undefined) => {
  if (!value) return null;
  if (value === "estrategico") return "ESTRATEGICO";
  if (value === "operativo") return "OPERATIVO";
  if (value === "bajo") return "BAJO";
  return "CRISIS";
};

const normalizeChecklist = (items: Array<Record<string, unknown>> | undefined) => {
  if (!items || !items.length) return [];
  return items
    .map((item) => {
      if (typeof item.label === "string") return item.label;
      if (typeof item.title === "string") return item.title;
      return null;
    })
    .filter(Boolean) as string[];
};

export function TaskDetailDrawer({
  open,
  task,
  onClose,
  onSave,
  onDelete,
  isSaving = false,
  isDeleting = false,
}: TaskDetailDrawerProps) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [objectiveInput, setObjectiveInput] = useState("");
  const [statusInput, setStatusInput] = useState<
    "draft" | "planned" | "in_progress" | "blocked" | "done" | "overdue"
  >("planned");
  const [impactInput, setImpactInput] = useState<
    "crisis" | "estrategico" | "operativo" | "bajo"
  >("operativo");
  const [priorityInput, setPriorityInput] = useState<"p0" | "p1" | "p2" | "p3">(
    "p2",
  );

  useEffect(() => {
    if (!task) return;
    setTitle(task.title);
    setDate(formatInputDate(task.startAt ?? task.dueAt ?? task.date ?? ""));
    setObjectiveInput(task.objective ?? "");
    setStatusInput(task.status ?? "planned");
    setImpactInput(task.impact ?? "operativo");
    setPriorityInput(task.priority ?? "p2");
  }, [task]);

  if (!open || !task) return null;

  const derivedStatus = resolveStatus(task.labels, task.date);
  const derivedImpact = resolveImpact(task.labels);
  const status = resolveStatusLabel(task.status) ?? derivedStatus;
  const impact = resolveImpactLabel(task.impact) ?? derivedImpact;
  const owner = task.workers[0] ?? "Sin responsable";
  const roles = task.labels.filter((label) => label.trim()).slice(0, 4);
  const roleSummary = summarizeAssignments(task.assignments ?? [], task.workers);
  const checklist = normalizeChecklist(task.checklist);
  const links = task.links ?? [];
  const objective = task.objective ?? "Posicionar el mensaje central del candidato en medios digitales.";

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="Cerrar"
        onClick={onClose}
        className="absolute inset-0 bg-background/70"
      />
      <aside className="absolute right-0 top-0 h-full w-full max-w-xl border-l border-border/80 bg-card/85 p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-3">
            <p className={labelMuted}>Actividad activa</p>
            <div className="space-y-2">
              <div className="rounded-xl border border-border/70 bg-card/70 px-3 py-2">
                <input
                  type="text"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  className="w-full bg-transparent text-xl font-semibold text-foreground outline-none"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-accent-blue/40 bg-accent-blue/10 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-accent-blue">
                  {task.kind}
                </span>
                <span className="rounded-full border border-border/70 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                  {task.listName || "Sin candidato"}
                </span>
                <span className="rounded-full border border-accent-amber/40 bg-accent-amber/10 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-accent-amber">
                  {impact}
                </span>
                <span className="rounded-full border border-border/70 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-foreground/70">
                  {status}
                </span>
              </div>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-border/80 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
            >
              Cerrar
            </button>
            <div className="flex gap-2">
              <button type="button" className={cn(pillBlueSoft, "px-3 py-1 text-[10px]")}>Duplicar</button>
              <button type="button" className={cn(pillAmberSoft, "px-3 py-1 text-[10px]")}>Archivar</button>
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-5 text-sm">
          <section className="rounded-2xl border border-border/80 bg-card/60 p-4">
            <p className={labelMutedTight}>Tiempo</p>
            <div className="mt-3 grid gap-3">
              <div className="rounded-xl border border-border/70 bg-card/70 px-3 py-2 text-foreground/80">
                <input
                  type="datetime-local"
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                  className="w-full bg-transparent text-foreground/80 outline-none"
                />
              </div>
              <div className="rounded-xl border border-border/70 bg-card/70 px-3 py-2 text-xs text-muted-foreground">
                Zona horaria local · Recordatorio 60 min antes
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-border/80 bg-card/60 p-4">
            <p className={labelMutedTight}>Estado e impacto</p>
            <div className="mt-3 grid gap-3 md:grid-cols-3">
              <div className="rounded-xl border border-border/70 bg-card/70 px-3 py-2 text-foreground/80">
                <select
                  value={statusInput}
                  onChange={(event) =>
                    setStatusInput(
                      event.target.value as
                        | "draft"
                        | "planned"
                        | "in_progress"
                        | "blocked"
                        | "done"
                        | "overdue",
                    )
                  }
                  className="w-full bg-transparent text-foreground/80 outline-none"
                >
                  {[
                    "draft",
                    "planned",
                    "in_progress",
                    "blocked",
                    "done",
                    "overdue",
                  ].map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
              </div>
              <div className="rounded-xl border border-border/70 bg-card/70 px-3 py-2 text-foreground/80">
                <select
                  value={impactInput}
                  onChange={(event) =>
                    setImpactInput(
                      event.target.value as "crisis" | "estrategico" | "operativo" | "bajo",
                    )
                  }
                  className="w-full bg-transparent text-foreground/80 outline-none"
                >
                  {(["crisis", "estrategico", "operativo", "bajo"] as const).map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
              </div>
              <div className="rounded-xl border border-border/70 bg-card/70 px-3 py-2 text-foreground/80">
                <select
                  value={priorityInput}
                  onChange={(event) =>
                    setPriorityInput(event.target.value as "p0" | "p1" | "p2" | "p3")
                  }
                  className="w-full bg-transparent text-foreground/80 outline-none"
                >
                  {(["p0", "p1", "p2", "p3"] as const).map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-border/80 bg-card/60 p-4">
            <p className={labelMutedTight}>Asignacion</p>
            <div className="mt-3 grid gap-3">
              <div className="flex items-center gap-3 rounded-xl border border-border/70 bg-card/70 px-3 py-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-blue-500/40 bg-blue-500/10 text-xs uppercase tracking-[0.2em] text-blue-200">
                  {getInitials(owner)}
                </span>
                <div>
                  <p className="text-sm font-semibold text-foreground">{owner}</p>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Responsable</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {task.workers.length ? (
                  task.workers.map((worker) => (
                    <span key={worker} className={cn(pillBlueSoft, "px-3 py-1 text-[10px] uppercase tracking-[0.2em]")}>{worker}</span>
                  ))
                ) : (
                  <span className="rounded-full border border-border/70 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Sin asignar</span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {roleSummary.length ? (
                  roleSummary.map((role: { label: string; count: number }) => (
                    <span
                      key={`${role.label}-${role.count}`}
                      className={cn(pillAmberSoft, "px-3 py-1 text-[10px] uppercase tracking-[0.2em]")}
                    >
                      {role.label} x{role.count}
                    </span>
                  ))
                ) : roles.length ? (
                  roles.map((label) => (
                    <span key={label} className={cn(pillAmberSoft, "px-3 py-1 text-[10px] uppercase tracking-[0.2em]")}>{label}</span>
                  ))
                ) : (
                  <span className="rounded-full border border-border/70 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Sin roles</span>
                )}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-border/80 bg-card/60 p-4">
            <p className={labelMutedTight}>Objetivo / Brief</p>
            <div className="mt-3 space-y-3">
              <div className="rounded-xl border border-border/70 bg-card/70 px-3 py-2 text-foreground/80">
                <input
                  type="text"
                  value={objectiveInput}
                  onChange={(event) => setObjectiveInput(event.target.value)}
                  className="w-full bg-transparent text-foreground/80 outline-none"
                />
              </div>
              <div className="min-h-[96px] rounded-xl border border-border/70 bg-card/70 px-3 py-2 text-sm text-muted-foreground">
                Brief y lineamientos clave para el equipo. Links y referencias internas.
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-border/80 bg-card/60 p-4">
            <p className={labelMutedTight}>Checklist</p>
            <div className="mt-3 space-y-2">
              {checklist.length ? (
                checklist.map((item: string) => (
                  <div key={item} className="flex items-center justify-between rounded-xl border border-border/70 bg-card/70 px-3 py-2">
                    <span className="text-sm text-foreground/70">{item}</span>
                    <span className="rounded-full border border-border/70 px-2 py-1 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Pendiente</span>
                  </div>
                ))
              ) : (
                <div className="rounded-xl border border-dashed border-border/70 bg-card/70 px-3 py-2 text-xs text-muted-foreground">
                  Agregar subtarea...
                </div>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-border/80 bg-card/60 p-4">
            <p className={labelMutedTight}>Links y adjuntos</p>
            <div className="mt-3 space-y-2">
              {links.length ? (
                links.map((item: string) => (
                  <div key={item} className="rounded-xl border border-border/70 bg-card/70 px-3 py-2 text-xs text-muted-foreground">
                    {item}
                  </div>
                ))
              ) : (
                <div className="rounded-xl border border-dashed border-border/70 bg-card/70 px-3 py-2 text-xs text-muted-foreground">
                  Adjuntar archivo o link
                </div>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-border/80 bg-card/60 p-4">
            <p className={labelMutedTight}>Comentarios</p>
            <div className="mt-3 space-y-2">
              <div className="rounded-xl border border-border/70 bg-card/70 px-3 py-2 text-xs text-muted-foreground">
                09:12 · Equipo Comms · Ajustar copy final.
              </div>
              <div className="rounded-xl border border-dashed border-border/70 bg-card/70 px-3 py-2 text-xs text-muted-foreground">
                Agregar comentario...
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-border/80 bg-card/60 p-4">
            <p className={labelMutedTight}>Actividad</p>
            <div className="mt-3 space-y-2">
              <div className="rounded-xl border border-border/70 bg-card/70 px-3 py-2 text-xs text-muted-foreground">
                10:05 · Equipo Operativo · Actualizo la fecha a 20 Ene.
              </div>
              <div className="rounded-xl border border-border/70 bg-card/70 px-3 py-2 text-xs text-muted-foreground">
                10:18 · Equipo Data · Agrego etiqueta "Urgente".
              </div>
            </div>
          </section>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() =>
              onSave?.({
                id: task.id,
                title,
                dueAt: date ? new Date(date).toISOString() : null,
                objective: objectiveInput || null,
                status: statusInput,
                impact: impactInput,
                priority: priorityInput,
              })
            }
            disabled={isSaving}
            className={cn(
              pillAmberSoft,
              "px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.25em] disabled:cursor-not-allowed disabled:opacity-60",
            )}
          >
            {isSaving ? "Guardando" : "Guardar"}
          </button>
          <button
            type="button"
            onClick={() => onDelete?.(task.id)}
            disabled={isDeleting}
            className="rounded-full border border-accent-amber/40 bg-accent-amber/5 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-accent-amber disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isDeleting ? "Eliminando" : "Eliminar"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-border/80 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-muted-foreground"
          >
            Cancelar
          </button>
        </div>
      </aside>
    </div>
  );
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

function formatInputDate(value: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (input: number) => String(input).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`;
}
