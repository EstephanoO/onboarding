"use client";

import type { InsightsPanelKey, InsightsSnapshot } from "@/src/db/social/types";
import {
  labelAccent,
  surfaceInset,
  surfaceInsetStrong,
  surfaceTier2,
} from "@/src/ui/tokens";

const overviewHighlights = [
  "Interacciones",
  "Sentimiento neto",
  "Seguidores",
  "Conversacion",
] as const;

const competitorHighlights = [
  { label: "Cuota de voz", value: "41%" },
  { label: "Ventaja interaccion", value: "+0.6" },
  { label: "Ventaja sentimiento", value: "+7" },
  { label: "Ventaja crecimiento", value: "+9k" },
] as const;

type InsightsMainPanelProps = {
  panel: InsightsPanelKey;
  insights: InsightsSnapshot;
};

export function InsightsMainPanel({ panel, insights }: InsightsMainPanelProps) {
  return (
    <div className="flex flex-col gap-3">
      {panel === "overview" && (
        <section className="flex flex-col gap-3">
          <div className={surfaceTier2}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className={labelAccent}>
                  Resumen
                </p>
                <h2 className="text-base font-semibold text-foreground">
                  Tendencias del periodo
                </h2>
              </div>
              <div className="flex flex-wrap gap-2 text-[11px] text-foreground/70">
                {insights.overviewStats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-md border border-border/70 px-2 py-1"
                  >
                    <span className="text-foreground/50">{stat.label}:</span>{" "}
                    <span className="text-foreground">{stat.value}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {overviewHighlights.map((label) => (
                <div
                  key={label}
                  className={`${surfaceInsetStrong} p-2`}
                >
                  <div className="flex items-center justify-between text-[11px] text-foreground/60">
                    <span>{label}</span>
                    <span className="text-accent-blue">+12%</span>
                  </div>
                  <div className="mt-2 h-20 rounded-md bg-gradient-to-r from-card/70 via-background/60 to-card/60" />
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_220px]">
            <div className={surfaceTier2}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={labelAccent}>
                    Principales detonantes
                  </p>
                  <h3 className="text-sm font-semibold text-foreground">
                    Mejores publicaciones del periodo
                  </h3>
                </div>
                <span className="text-[11px] text-accent-blue">Mejores 5</span>
              </div>
              <div className="mt-2 space-y-2">
                {insights.topPosts.map((post) => (
                  <div
                    key={post.title}
                    className={`${surfaceInset} flex items-center justify-between px-3 py-2`}
                  >
                    <div>
                      <p className="text-sm text-foreground">{post.title}</p>
                      <p className="text-[11px] text-foreground/50">{post.meta}</p>
                    </div>
                    <span className="text-[11px] text-accent-amber">{post.metric}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className={surfaceTier2}>
              <p className={labelAccent}>
                Temas
              </p>
              <h3 className="text-sm font-semibold text-foreground">Dominancia</h3>
              <div className="mt-2 space-y-2">
                {insights.topics.map((topic) => (
                  <div
                    key={topic.label}
                    className={`${surfaceInset} flex items-center justify-between px-2 py-2`}
                  >
                    <span className="text-[11px] text-foreground/70">{topic.label}</span>
                    <span className="text-[11px] text-accent-blue">{topic.value}</span>
                  </div>
                ))}
              </div>
              <div className="mt-2 rounded-md border border-border/70 bg-gradient-to-br from-card/60 via-background/70 to-background/80 p-2 text-[11px] text-foreground/60">
                Tema #1 mantiene liderazgo pero baja en compartidos.
              </div>
            </div>
          </div>
        </section>
      )}

      {panel === "content" && (
        <section className="flex flex-col gap-3">
          <div className={surfaceTier2}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className={labelAccent}>
                  Contenido
                </p>
                <h2 className="text-base font-semibold text-foreground">
                  Rendimiento por formato
                </h2>
              </div>
              <div className="flex flex-wrap gap-2 text-[11px] text-foreground/70">
                <span className="rounded-full border border-border/70 px-2 py-1">
                  Orden: TI
                </span>
                <span className="rounded-full border border-border/70 px-2 py-1">
                  Formato: Todos
                </span>
              </div>
            </div>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              {insights.contentKpis.map((kpi) => (
                <div
                  key={kpi.label}
                  className={`${surfaceInset} px-2 py-2`}
                >
                  <p className="text-[11px] text-foreground/50">{kpi.label}</p>
                  <p className="text-sm font-semibold text-foreground">{kpi.value}</p>
                </div>
              ))}
            </div>
          </div>

          <div className={surfaceTier2}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground">Mejores publicaciones</h3>
              <span className="text-[11px] text-foreground/50">Mejores 4</span>
            </div>
            <div className="mt-2 space-y-2">
              {insights.contentRows.map((row) => (
                <div
                  key={row.title}
                  className={`grid gap-2 rounded-md border border-border/70 bg-card/70 px-3 py-2 text-[11px] text-foreground/70 sm:grid-cols-[1.4fr_0.6fr_0.5fr_0.7fr_0.5fr]`}
                >
                  <span className="text-foreground">{row.title}</span>
                  <span>{row.format}</span>
                  <span>{row.date}</span>
                  <span className="text-accent-amber">{row.metric}</span>
                  <span className="text-accent-blue">{row.sentiment}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div className={surfaceTier2}>
              <h3 className="text-sm font-semibold text-foreground">TI por formato</h3>
              <div className="mt-2 h-24 rounded-md bg-gradient-to-r from-card/70 via-background/60 to-card/60" />
            </div>
            <div className={surfaceTier2}>
              <h3 className="text-sm font-semibold text-foreground">Mejor dia/hora</h3>
              <div className="mt-2 h-24 rounded-md bg-gradient-to-r from-accent-amber/10 via-background/60 to-card/60" />
            </div>
          </div>
        </section>
      )}

      {panel === "conversation" && (
        <section className="flex flex-col gap-3">
          <div className={surfaceTier2}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className={labelAccent}>
                  Conversacion
                </p>
                <h2 className="text-base font-semibold text-foreground">
                  Temas y sentimiento
                </h2>
              </div>
              <div className="flex flex-wrap gap-2 text-[11px] text-foreground/70">
                {insights.conversationKpis.map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-md border border-border/70 px-2 py-1"
                  >
                    <span className="text-foreground/50">{kpi.label}:</span>{" "}
                    <span className="text-foreground">{kpi.value}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-3 grid gap-3 md:grid-cols-[minmax(0,1fr)_220px]">
              <div className={`${surfaceInsetStrong} p-2`}>
                <p className="text-[11px] text-foreground/60">Temas</p>
                <div className="mt-2 space-y-2">
                  {insights.topics.map((topic) => (
                    <div
                      key={topic.label}
                      className={`${surfaceInset} flex items-center justify-between px-2 py-2`}
                    >
                      <span className="text-[11px] text-foreground/70">{topic.label}</span>
                      <span className="text-[11px] text-accent-blue">{topic.value}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className={`${surfaceInsetStrong} p-2`}>
                <p className="text-[11px] text-foreground/60">Sentimiento por tema</p>
                <div className="mt-2 space-y-2">
                  {insights.sentimentByTopic.map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between text-[11px] text-foreground/70"
                    >
                      <span>{item.label}</span>
                      <span className="text-accent-amber">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div className={surfaceTier2}>
              <h3 className="text-sm font-semibold text-foreground">Preguntas principales</h3>
              <div className="mt-2 space-y-2 text-[11px] text-foreground/70">
                {insights.faqItems.map((item) => (
                  <div
                    key={item.q}
                    className={`${surfaceInset} flex items-center justify-between px-2 py-2`}
                  >
                    <span>{item.q}</span>
                    <span className="text-accent-blue">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className={surfaceTier2}>
              <h3 className="text-sm font-semibold text-foreground">Comentarios clave</h3>
              <div className="mt-2 space-y-2 text-[11px] text-foreground/70">
                {insights.commentSamples.map((comment) => (
                  <div
                    key={comment}
                    className={`${surfaceInset} px-2 py-2`}
                  >
                    {comment}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {panel === "competitors" && (
        <section className="flex flex-col gap-3">
          <div className="grid gap-2 md:grid-cols-4">
            {competitorHighlights.map((item) => (
              <div
                key={item.label}
                className={`${surfaceInsetStrong} p-2`}
              >
                <p className={labelAccent}>
                  {item.label}
                </p>
                <p className="mt-1 text-lg font-semibold text-foreground">{item.value}</p>
              </div>
            ))}
          </div>

          <div className={surfaceTier2}>
            <h3 className="text-sm font-semibold text-foreground">Comparativo</h3>
            <div className="mt-2 space-y-2 text-[11px] text-foreground/70">
              {insights.competitors.map((item) => (
                <div
                  key={item.name}
                  className="grid gap-2 rounded-md border border-border/70 bg-card/70 px-3 py-2 sm:grid-cols-[1fr_repeat(5,0.7fr)]"
                >
                  <span className="text-foreground">{item.name}</span>
                  <span>{item.followers}</span>
                  <span>{item.growth}</span>
                  <span>{item.interactions}</span>
                  <span className="text-accent-amber">{item.er}</span>
                  <span className="text-accent-blue">{item.sentiment}</span>
                </div>
              ))}
            </div>
          </div>

          <div className={surfaceTier2}>
            <h3 className="text-sm font-semibold text-foreground">
              Donde ganamos / donde perdemos
            </h3>
            <div className="mt-2 space-y-2 text-[11px] text-foreground/70">
              {insights.competitorInsights.map((item) => (
                <div
                  key={item}
                  className={`${surfaceInset} px-2 py-2`}
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {panel === "alerts" && (
        <section className="flex flex-col gap-3">
          <div className={surfaceTier2}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className={labelAccent}>
                  Alertas
                </p>
                <h2 className="text-base font-semibold text-foreground">
                  Timeline de picos
                </h2>
              </div>
              <div className="flex gap-2 text-[11px] text-foreground/70">
                <span className="rounded-full border border-border/70 px-2 py-1">
                  Peaks 2
                </span>
                <span className="rounded-full border border-border/70 px-2 py-1">
                  Max 72/100
                </span>
                <span className="rounded-full border border-border/70 px-2 py-1">
                  Neg +18%
                </span>
                <span className="rounded-full border border-border/70 px-2 py-1">
                  Detonantes 5
                </span>
              </div>
            </div>
            <div className="mt-2 grid gap-2 md:grid-cols-2">
              {insights.alertTimeline.map((alert) => (
                <div
                  key={alert.date}
                  className="rounded-lg border border-border/70 bg-card/70 p-3"
                >
                  <div className="flex items-center justify-between text-[11px] text-foreground/60">
                    <span>{alert.date}</span>
                    <span className="text-accent-amber">Severidad {alert.severity}</span>
                  </div>
                  <p className="mt-2 text-sm text-foreground">{alert.detail}</p>
                  <button
                    type="button"
                    className="mt-3 w-full rounded-md border border-accent-blue/40 bg-accent-blue/10 px-3 py-1 text-[11px] text-accent-blue"
                  >
                    Ver detonantes
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div className={surfaceTier2}>
              <h3 className="text-sm font-semibold text-foreground">Detonantes</h3>
              <div className="mt-2 space-y-2 text-[11px] text-foreground/70">
                {insights.triggerPosts.map((item) => (
                  <div
                    key={item}
                    className={`${surfaceInset} px-2 py-2`}
                  >
                    {item}
                  </div>
                ))}
              </div>
              <div className="mt-2 flex flex-wrap gap-2 text-[11px]">
                {insights.keywordChips.map((chip) => (
                  <span
                    key={chip}
                    className="rounded-full border border-border/70 px-2 py-1 text-foreground/60"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>
            <div className={surfaceTier2}>
              <h3 className="text-sm font-semibold text-foreground">Respuesta sugerida</h3>
              <div className="mt-2 space-y-2 text-[11px] text-foreground/70">
                {insights.alertRecommendations.map((item) => (
                  <div
                    key={item}
                    className={`${surfaceInset} px-2 py-2`}
                  >
                    {item}
                  </div>
                ))}
              </div>
              <button
                type="button"
                className="mt-3 w-full rounded-md border border-accent-amber/40 bg-accent-amber/10 px-3 py-2 text-[11px] text-accent-amber"
              >
                Copiar respuesta
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
