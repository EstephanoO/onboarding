import { cn } from "@/src/ui/cn";
import {
  labelMutedTight,
  panelSurface,
  pillAmber,
  pillBlue,
} from "@/src/ui/tokens";

type AgendaFiltersBarProps = {
  title: string;
  breadcrumb: string;
  dateRangeLabel: string;
  assigneeLabel: string;
  onlyPendingLabel: string;
};

export function AgendaFiltersBar({
  title,
  breadcrumb,
  dateRangeLabel,
  assigneeLabel,
  onlyPendingLabel,
}: AgendaFiltersBarProps) {
  return (
    <section
      className={cn(
        panelSurface,
        "sticky top-4 z-10 px-4 py-3 shadow-[0_14px_32px_rgba(0,0,0,0.45)] backdrop-blur",
      )}
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className={cn(labelMutedTight, "tracking-[0.28em]")}>
            {breadcrumb}
          </p>
          <h1 className="text-xl font-semibold text-foreground">{title}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-foreground/70">
          <div className="flex items-center gap-2 rounded-full border border-border/80 bg-card/70 px-3 py-1.5">
            <span className={labelMutedTight}>
              Rango
            </span>
            <span className="font-medium text-foreground">{dateRangeLabel}</span>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-border/80 bg-card/70 px-3 py-1.5">
            <span className={labelMutedTight}>
              Asignado
            </span>
            <span className="font-medium text-foreground">{assigneeLabel}</span>
          </div>
          <button
            type="button"
            className={cn(
              pillAmber,
              "px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em]",
            )}
          >
            {onlyPendingLabel}
          </button>
        </div>
        <button
          type="button"
          className={cn(
            pillBlue,
            "inline-flex items-center gap-2 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.25em]",
          )}
        >
          + Crear
        </button>
      </div>
    </section>
  );
}
