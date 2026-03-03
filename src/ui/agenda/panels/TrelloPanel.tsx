import { cn } from "@/src/ui/cn";
import {
  labelAccent,
  panelColumn,
  panelSurface,
  surfaceInsetStrong,
} from "@/src/ui/tokens";

type TrelloCard = {
  id: string;
  title: string;
  dueAt?: string;
};

type TrelloList = {
  id: string;
  name: string;
  cards: TrelloCard[];
};

type TrelloPanelProps = {
  lists: TrelloList[];
};

export function TrelloPanel({ lists }: TrelloPanelProps) {
  return (
    <section className={cn(panelSurface, "px-4 py-3 shadow-[0_18px_36px_rgba(0,0,0,0.45)]")}>
      <div className="flex gap-4 overflow-x-auto pb-2">
        {lists.map((list) => (
          <div
            key={list.id}
            className={cn("min-w-[280px] flex-1 px-4 py-3", panelColumn)}
          >
            <p className={labelAccent}>
              {list.name}
            </p>
            <div className="mt-3 space-y-3">
              {list.cards.map((card) => (
                <div
                  key={card.id}
                  className={cn(surfaceInsetStrong, "px-3 py-2.5")}
                >
                  <p className="text-sm font-semibold text-foreground">{card.title}</p>
                  {card.dueAt ? (
                    <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-accent-amber">
                      {card.dueAt}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
