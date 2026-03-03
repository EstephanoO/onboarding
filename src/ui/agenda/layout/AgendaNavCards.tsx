import { agendaNavCards } from "@/src/ui/fixtures/agenda";

type AgendaNavCardsProps = {
  activePanel: "calendar" | "trello";
  onSelect: (panel: "calendar" | "trello") => void;
};

export function AgendaNavCards({ activePanel, onSelect }: AgendaNavCardsProps) {
  return (
    <section className="grid gap-3 lg:grid-cols-2">
      {agendaNavCards.map((card) => {
        const isActive = activePanel === card.key;
        return (
          <button
            key={card.key}
            type="button"
            onClick={() => onSelect(card.key)}
            className={`flex items-center justify-between gap-4 rounded-2xl border px-4 py-3 text-left transition ${
              isActive
                ? "border-accent-blue/50 bg-[linear-gradient(135deg,_color-mix(in_oklch,_var(--accent-blue)_35%,_transparent),_var(--color-background))] text-foreground shadow-[0_18px_32px_rgba(0,0,0,0.45)]"
                : "border-border/80 bg-card/60 text-foreground/80 hover:border-accent-blue/30"
            }`}
          >
            <div className="space-y-1">
              <span className="text-[10px] uppercase tracking-[0.3em] text-accent-amber/80">
                {card.title}
              </span>
              <span className="text-base font-semibold">{card.preview}</span>
              <span className="text-xs text-muted-foreground">{card.detail}</span>
            </div>
            <span className="rounded-full border border-accent-blue/30 bg-accent-blue/10 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-accent-blue">
              Abrir
            </span>
          </button>
        );
      })}
    </section>
  );
}
