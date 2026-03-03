"use client";

import type { InsightsSnapshot } from "@/src/db/social/types";
import {
  labelAccent,
  pillAmber,
  pillBlue,
  surfaceInset,
  surfaceTier2,
} from "@/src/ui/tokens";

type InsightsActionPanelProps = {
  insights: InsightsSnapshot;
};

export function InsightsActionPanel({ insights }: InsightsActionPanelProps) {

  return (
    <aside className={`flex flex-col gap-3 ${surfaceTier2}`}>
      <div>
        <p className={labelAccent}>
          Centro de accion
        </p>
        <h3 className="text-sm font-semibold text-foreground">Resumen IA del periodo</h3>
      </div>
      <div className="space-y-2 text-[11px] text-foreground/65">
        {insights.actionSummary.map((item) => (
          <div
            key={item}
            className={`${surfaceInset} px-3 py-2`}
          >
            {item}
          </div>
        ))}
      </div>
      <div>
        <p className={`mt-3 ${labelAccent}`}>
          Acciones recomendadas
        </p>
        <div className="mt-2 space-y-2">
          {insights.actionItems.map((item) => (
            <div
              key={item.title}
              className={`${surfaceInset} px-3 py-2`}
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-foreground">{item.title}</p>
                <span className="text-[11px] uppercase tracking-[0.2em] text-accent-blue">
                  {item.priority}
                </span>
              </div>
              <p className="text-[11px] text-foreground/60">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-auto grid gap-2 text-[11px]">
        <button
          type="button"
          className={`${pillBlue} w-full rounded-md px-3 py-2 text-[11px]`}
        >
          Ver detonantes
        </button>
        <button
          type="button"
          className={`${pillBlue} w-full rounded-md px-3 py-2 text-[11px]`}
        >
          Ver preguntas
        </button>
        <button
          type="button"
          className={`${pillAmber} w-full rounded-md px-3 py-2 text-[11px]`}
        >
          Comparar rivales
        </button>
      </div>
    </aside>
  );
}
