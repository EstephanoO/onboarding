"use client";

import type { InsightsSnapshot } from "@/src/db/social/types";
import { labelAccent } from "@/src/ui/tokens";

type InsightsKpiGridProps = {
  insights: InsightsSnapshot;
};

export function InsightsKpiGrid({ insights }: InsightsKpiGridProps) {

  return (
    <section className="grid gap-2 md:grid-cols-4">
      {insights.kpis.map((kpi) => (
        <div
          key={kpi.label}
          className="group rounded-lg border border-border/80 bg-gradient-to-br from-card/70 via-background/60 to-card/60 p-2"
        >
          <div className={`flex items-center justify-between text-[11px] uppercase tracking-[0.2em] ${labelAccent}`}>
            <span>{kpi.label}</span>
            <span className="text-accent-blue">{kpi.delta}</span>
          </div>
          <div className="mt-2 flex items-end justify-between">
            <div className="text-2xl font-semibold text-foreground">{kpi.value}</div>
            <div className="flex gap-1">
              <span className="h-7 w-1 rounded-full bg-muted" />
              <span className="h-5 w-1 rounded-full bg-muted" />
              <span className="h-8 w-1 rounded-full bg-accent-blue" />
              <span className="h-4 w-1 rounded-full bg-muted" />
              <span className="h-6 w-1 rounded-full bg-accent-amber" />
            </div>
          </div>
          <p className="mt-1 text-[11px] text-foreground/55">{kpi.note}</p>
        </div>
      ))}
    </section>
  );
}
