"use client";

import type { InsightsPanelKey, InsightsSnapshot } from "@/src/db/social/types";
import { labelAccent } from "@/src/ui/tokens";

type InsightsNavCardsProps = {
  panel: InsightsPanelKey;
  onSelect: (panel: InsightsPanelKey) => void;
  insights: InsightsSnapshot;
};

export function InsightsNavCards({ panel, onSelect, insights }: InsightsNavCardsProps) {
  return (
    <section className="grid gap-2 md:grid-cols-5">
      {insights.navCards.map((card) => {
        const isActive = panel === card.key;
        return (
          <button
            key={card.key}
            type="button"
            onClick={() => onSelect(card.key)}
            className={`group flex flex-col gap-2 rounded-lg border p-2 text-left transition ${
              isActive
                ? "border-accent-blue/40 bg-accent-blue/10"
                : "border-border/80 bg-card/60 hover:border-accent-blue/50"
            }`}
          >
            <span className={labelAccent}>
              {card.title}
            </span>
            <span className="text-sm font-semibold text-foreground">{card.detail}</span>
            <span className="text-[11px] text-foreground/55">{card.tag}</span>
          </button>
        );
      })}
    </section>
  );
}
