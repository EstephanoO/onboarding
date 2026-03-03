"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { padronData } from "@/src/db/constants/padron";
import { ProtectedRoute } from "@/src/auth/ProtectedRoute";
import { authStorage } from "@/src/auth/storage";
import { getSessionLabel } from "@/src/auth/session";
import { partidosData } from "@/src/db/constants/partidos2";
import { useOnboardingProfile } from "@/src/onboarding/hooks/useOnboardingProfile";

export function ClientDashboardView() {
  const router = useRouter();
  const session = getSessionLabel();
  const data = useOnboardingProfile();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    if (session?.role === "admin") {
      router.replace("/dashboard/admin");
      return;
    }
    if (session?.role === "worker") {
      router.replace("/dashboard/worker");
      return;
    }
    if (data.status === "missing") {
      router.replace("/onboarding");
    }
  }, [data.status, router, session?.role]);

  if (session?.role === "admin" || session?.role === "worker" || data.status === "missing") {
    return null;
  }

  return (
    <ProtectedRoute requiredRole="cliente">
        <div className="min-h-screen bg-background text-foreground px-6 py-10">
          <div className="mx-auto max-w-5xl space-y-6">
            <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-2">
                <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
                  Dashboard
                </p>
                <h1 className="text-3xl font-semibold text-foreground sm:text-4xl">
                  Resumen de onboarding
                </h1>
                <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                  <span>Contexto nacional desde el padrón electoral.</span>
                  {session && (
                    <span className="rounded-full border border-border/80 bg-card/40 px-3 py-1 text-xs uppercase tracking-[0.2em]">
                      {session.email} · {session.role}
                    </span>
                  )}
                </div>
              </div>
              <button
              type="button"
              onClick={() => {
                if (isLoggingOut) return;
                setIsLoggingOut(true);
                authStorage.clear();
                router.push("/login");
                }}
                disabled={isLoggingOut}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-border/80 px-4 py-2 text-sm text-foreground/70 transition hover:border-accent-amber/40 disabled:cursor-not-allowed disabled:border-border/60 disabled:text-muted-foreground sm:w-auto"
              >
                {isLoggingOut ? (
                  <>
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-border border-t-foreground/70" />
                    <span>Saliendo...</span>
                  </>
                ) : (
                  "Cerrar sesión"
                )}
              </button>
            </header>

            <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-border/80 bg-card/40 p-5">
              <p className="text-sm text-muted-foreground">Electores</p>
              <p className="text-2xl font-semibold text-foreground">
                {padronData.national.region.data.summary.totalElectores.toLocaleString()}
              </p>
            </div>
            <div className="rounded-2xl border border-border/80 bg-card/40 p-5">
              <p className="text-sm text-muted-foreground">Mujeres</p>
              <p className="text-2xl font-semibold text-foreground">
                {padronData.national.region.data.summary.mujeres.toLocaleString()}
              </p>
            </div>
            <div className="rounded-2xl border border-border/80 bg-card/40 p-5">
              <p className="text-sm text-muted-foreground">Hombres</p>
              <p className="text-2xl font-semibold text-foreground">
                {padronData.national.region.data.summary.hombres.toLocaleString()}
              </p>
            </div>
          </div>

          {data.status === "error" && (
            <div className="rounded-2xl border border-border/80 bg-card/40 p-6 text-foreground/70">
              No pudimos cargar tu onboarding. Intenta de nuevo.
            </div>
          )}

          {data.status === "ready" && (
            <div className="space-y-6 rounded-2xl border border-border/80 bg-card/40 p-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-border/80 bg-card/50 p-4">
                  <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
                    Candidato
                  </p>
                  <p className="text-lg text-foreground">
                    {String(data.payload?.campaignProfile?.firstName || "")} {" "}
                    {String(data.payload?.campaignProfile?.lastName || "")}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {String(data.payload?.campaignProfile?.residence || "")}
                  </p>
                </div>
                <div className="rounded-xl border border-border/80 bg-card/50 p-4">
                  <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
                    Partido
                  </p>
                  {(() => {
                    const partyId = String(data.payload?.politicalParty || "");
                    const party = partidosData.items.find(
                      (item) => item.TxCodOp === partyId,
                    );
                    if (!party) {
                      return <p className="text-sm text-muted-foreground">Sin partido</p>;
                    }
                    return (
                      <div className="flex items-center gap-3">
                        <Image
                          src={party.logoUrl}
                          alt={party.TxDesOp}
                          width={40}
                          height={40}
                          sizes="40px"
                          className="h-10 w-10 rounded-full border border-border/70 bg-card/40 object-contain"
                        />
                        <span className="text-sm text-foreground/80">
                          {party.TxDesOp}
                        </span>
                      </div>
                    );
                  })()}
                </div>
              </div>

              <div className="grid gap-4 lg:grid-cols-3">
                <section className="space-y-3 rounded-2xl border border-border/80 bg-card/50 p-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Agenda</p>
                    <h2 className="text-lg text-foreground">Operación diaria</h2>
                    <p className="text-sm text-muted-foreground">
                      Calendario político, tablero de tareas y administración del equipo con
                      recordatorios activos.
                    </p>
                  </div>
                  <div className="grid gap-3 text-xs text-muted-foreground">
                    <div className="rounded-xl border border-border/80 bg-card/40 p-3">
                      Calendario estratégico: 3 eventos clave esta semana.
                    </div>
                    <div className="rounded-xl border border-border/80 bg-card/40 p-3">
                      Board táctico: 8 tareas en curso, 2 bloqueadas.
                    </div>
                    <div className="rounded-xl border border-border/80 bg-card/40 p-3">
                      Equipo: 5 responsables con recordatorios pendientes.
                    </div>
                  </div>
                </section>

                <section className="space-y-3 rounded-2xl border border-border/80 bg-card/50 p-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Social</p>
                    <h2 className="text-lg text-foreground">Radar de redes</h2>
                    <p className="text-sm text-muted-foreground">
                      Apify + Gemini para scraping, análisis total y KPIs de Instagram,
                      Facebook y TikTok.
                    </p>
                  </div>
                  <div className="space-y-3">
                    <div className="rounded-xl border border-border/80 bg-card/40 p-3 text-xs text-muted-foreground">
                      Cliente: 12.4k seguidores · 4.1% engagement.
                    </div>
                    <div className="rounded-xl border border-border/80 bg-card/40 p-3 text-xs text-muted-foreground">
                      Competencia: 3 adversarios monitoreados con picos recientes.
                    </div>
                    <div className="rounded-xl border border-border/80 bg-card/40 p-3 text-xs text-muted-foreground">
                      Hallazgos: narrativa positiva 62%, negativa 18%.
                    </div>
                  </div>
                </section>

                <section className="space-y-3 rounded-2xl border border-border/80 bg-card/50 p-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">GeoHub</p>
                    <h2 className="text-lg text-foreground">Mapa de campaña</h2>
                    <p className="text-sm text-muted-foreground">
                      Dashboard estilo ArcGIS para territorio, zonas calientes y rutas
                      prioritarias.
                    </p>
                  </div>
                  <div className="rounded-xl border border-border/80 bg-gradient-to-br from-accent-blue/10 via-card/40 to-accent-amber/10 p-4">
                    <div className="h-32 w-full rounded-xl border border-accent-blue/30 bg-gradient-to-br from-accent-blue/20 via-card/50 to-background/80" />
                    <p className="mt-3 text-xs text-muted-foreground">
                      Vista territorial simulada, lista para integrar capas.
                    </p>
                  </div>
                </section>
              </div>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
