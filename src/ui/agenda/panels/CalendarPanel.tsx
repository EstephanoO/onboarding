import { cn } from "@/src/ui/cn";
import {
  labelMuted,
  panelColumn,
  panelSurface,
  pillAmberSoft,
  pillBlueSoft,
  surfaceInset,
} from "@/src/ui/tokens";

export type CalendarItem = {
  title: string;
  time: string;
  type: "event" | "task" | "trello";
};

export type CalendarDay = {
  day: string;
  date: string;
  items: CalendarItem[];
};

type CalendarPanelProps = {
  week: CalendarDay[];
  maxVisible?: number;
  onShowAll?: (day: CalendarDay) => void;
};

const typeStyles: Record<
  CalendarItem["type"],
  { label: string; className: string; icon: string }
> = {
  event: {
    label: "Evento",
    icon: "📅",
    className: pillBlueSoft,
  },
  task: {
    label: "Tarea",
    icon: "✅",
    className: pillAmberSoft,
  },
  trello: {
    label: "Trello",
    icon: "🟦",
    className: pillBlueSoft,
  },
};

export function CalendarPanel({
  week,
  maxVisible = 3,
  onShowAll,
}: CalendarPanelProps) {
  return (
    <section className={cn(panelSurface, "px-4 py-4 shadow-[0_18px_36px_rgba(0,0,0,0.45)]")}>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
        {week.map((day) => {
          const visibleItems = day.items.slice(0, maxVisible);
          const hiddenCount = Math.max(day.items.length - maxVisible, 0);
          return (
            <div
              key={`${day.day}-${day.date}`}
              className={cn("flex flex-col gap-3", panelColumn, "px-3 py-3")}
            >
              <div className="flex items-center justify-between">
                <p className={labelMuted}>
                  {day.day}
                </p>
                <p className="text-sm font-semibold text-foreground">{day.date}</p>
              </div>
              <div className="space-y-3">
                {visibleItems.map((item) => {
                  const style = typeStyles[item.type];
                  return (
                    <div
                      key={`${item.time}-${item.title}`}
                      className={cn(
                        "rounded-lg border px-3 py-2.5 text-xs",
                        style.className,
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm" aria-hidden="true">
                          {style.icon}
                        </span>
                        <p className="font-semibold text-foreground">{item.title}</p>
                      </div>
                      <div className="mt-1 flex items-center justify-between text-[10px] uppercase tracking-[0.2em]">
                        <span className="text-muted-foreground">{item.time}</span>
                        <span>{style.label}</span>
                      </div>
                    </div>
                  );
                })}
                {hiddenCount > 0 ? (
                  <button
                    type="button"
                    onClick={() => onShowAll?.(day)}
                    className={cn(surfaceInset, "px-3 py-2 text-[10px] uppercase tracking-[0.2em] text-muted-foreground")}
                  >
                    +{hiddenCount} mas
                  </button>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
