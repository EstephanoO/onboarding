import { cn } from "@/src/ui/cn";
import {
  labelMuted,
  metaMuted,
  pillAmber,
  pillAmberSoft,
  pillBlueSoft,
  surfaceTier2Dense,
} from "@/src/ui/tokens";

type SidebarItem = {
  title: string;
  candidate: string;
  time: string;
  kind: "tarea" | "reunion" | "evento";
  statusLabel?: string;
  roleSummary: Array<{ label: string; count: number }>;
  task?: {
    id: string;
    title: string;
    date: string;
    listName: string;
    labels: string[];
    workers: string[];
    kind: "tarea" | "reunion" | "evento";
  };
};

type TodaySidebarProps = {
  nowItem?: SidebarItem;
  upcoming: SidebarItem[];
  critical: SidebarItem[];
  onCreate?: (type: "tarea" | "reunion" | "evento") => void;
  onSelectTask?: (task: SidebarItem["task"]) => void;
  onMarkDone?: (taskId?: string) => void;
  isCreating?: boolean;
};

export function TodaySidebar({
  nowItem,
  upcoming,
  critical,
  onCreate,
  onSelectTask,
  onMarkDone,
  isCreating = false,
}: TodaySidebarProps) {
  return (
    <aside className="space-y-3">
      <div className={cn(surfaceTier2Dense, "px-4 py-3")}>
        <p className={labelMuted}>Crear</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {([
            { label: "Tarea", value: "tarea" },
            { label: "Reunion", value: "reunion" },
            { label: "Evento", value: "evento" },
          ] as const).map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => onCreate?.(item.value)}
              disabled={isCreating}
              className={cn(
                item.value === "tarea" ? pillAmberSoft : pillBlueSoft,
                "px-3 py-1 text-[10px] uppercase tracking-[0.2em] transition disabled:cursor-not-allowed disabled:opacity-50",
              )}
            >
              + {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className={cn(surfaceTier2Dense, "px-4 py-3")}>
        <div className="flex items-center justify-between">
          <p className={labelMuted}>Ahora</p>
          <span className={cn(pillAmber, "px-2 py-0.5 text-[9px] uppercase tracking-[0.2em]")}>En curso</span>
        </div>
        {nowItem ? (
          <div className="mt-2 space-y-3">
            <button
              type="button"
              onClick={() => nowItem.task && onSelectTask?.(nowItem.task)}
              className="w-full rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-left transition hover:border-amber-500/60 hover:bg-amber-500/15"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-foreground">{nowItem.title}</p>
                  <p className={metaMuted}>{nowItem.candidate}</p>
                </div>
                <span className="text-[11px] text-foreground/70">{nowItem.time}</span>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {nowItem.roleSummary.length ? (
                  nowItem.roleSummary.map((role) => (
                    <span
                      key={role.label}
                      className="rounded-full border border-border/70 px-2 py-0.5 text-[9px] uppercase tracking-[0.2em] text-muted-foreground"
                    >
                      {role.label} x{role.count}
                    </span>
                  ))
                ) : (
                  <span className="rounded-full border border-border/70 px-2 py-0.5 text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
                    Sin equipo
                  </span>
                )}
              </div>
            </button>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => nowItem.task && onSelectTask?.(nowItem.task)}
                className={cn(pillBlueSoft, "px-3 py-1 text-[10px]")}
              >
                Abrir
              </button>
              <button
                type="button"
                onClick={() => onMarkDone?.(nowItem.task?.id)}
                className={cn(pillAmberSoft, "px-3 py-1 text-[10px]")}
              >
                Marcar hecho
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-2 rounded-xl border border-dashed border-border/70 bg-card/50 px-3 py-3 text-xs text-muted-foreground">
            Sin actividad en curso.
          </div>
        )}
      </div>

      <div className={cn(surfaceTier2Dense, "px-4 py-3")}>
        <p className={labelMuted}>Proximo</p>
        <div className="mt-2 space-y-2">
          {upcoming.length ? (
            upcoming.map((item) => (
              <button
                key={`${item.title}-${item.time}`}
                type="button"
                onClick={() => item.task && onSelectTask?.(item.task)}
                className="w-full rounded-xl border border-border/70 bg-card/60 px-3 py-2 text-left transition hover:border-accent-blue/40 hover:bg-accent-blue/10"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-foreground">{item.title}</p>
                    <p className={metaMuted}>{item.candidate}</p>
                  </div>
                  <span className="text-[11px] text-muted-foreground">{item.time}</span>
                </div>
              </button>
            ))
          ) : (
            <div className="rounded-xl border border-dashed border-border/70 bg-card/50 px-3 py-3 text-xs text-muted-foreground">
              Sin actividades proximas.
            </div>
          )}
        </div>
      </div>

      <div className={cn(surfaceTier2Dense, "px-4 py-3")}>
        <p className={labelMuted}>Criticos</p>
        <div className="mt-2 space-y-2">
          {critical.length ? (
            critical.map((item) => (
              <div key={`${item.title}-${item.time}`} className="space-y-3">
                <button
                  type="button"
                  onClick={() => item.task && onSelectTask?.(item.task)}
                  className="w-full rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-left transition hover:border-amber-500/60 hover:bg-amber-500/15"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-foreground">{item.title}</p>
                      <p className={metaMuted}>{item.candidate}</p>
                    </div>
                    <span className="rounded-full border border-accent-amber/40 px-2 py-0.5 text-[9px] uppercase tracking-[0.2em] text-accent-amber">
                      {item.statusLabel ?? "Atrasada"}
                    </span>
                  </div>
                </button>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => item.task && onSelectTask?.(item.task)}
                    className={cn(pillBlueSoft, "px-3 py-1 text-[10px]")}
                  >
                    Reprogramar
                  </button>
                  <button
                    type="button"
                    onClick={() => item.task && onSelectTask?.(item.task)}
                    className={cn(pillAmberSoft, "px-3 py-1 text-[10px]")}
                  >
                    Reasignar
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-xl border border-dashed border-border/70 bg-card/50 px-3 py-3 text-xs text-muted-foreground">
              Sin bloqueos criticos.
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
