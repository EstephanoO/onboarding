"use client";

import { useEffect } from "react";
import { padronData } from "@/src/db/constants/padron";
import { useAdminClients } from "@/src/onboarding/admin/hooks/useAdminClients";
import {
  defaultAdminLayoutConfig,
  useAdminLayout,
} from "@/src/ui/admin/AdminLayoutContext";
import { geohubCatalog } from "@/src/ui/admin/geohubCatalog";

export function AdminGeoHubView() {
  const { activeClient } = useAdminClients();
  const { setConfig } = useAdminLayout();

  useEffect(() => {
    setConfig({
      ...defaultAdminLayoutConfig,
      kicker: "War Room / Territorio",
      title: "GeoHub",
      subtitle: "Catalogo de mapas y contexto territorial de campana.",
      activeClient,
      enterClientHref: activeClient ? "/dashboard" : undefined,
    });

    return () => setConfig(defaultAdminLayoutConfig);
  }, [activeClient, setConfig]);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
              Catalogo GeoHub
            </p>
            <p className="text-sm text-muted-foreground">
              Administra mapas activos y plantillas territoriales.
            </p>
          </div>
          <span className="rounded-full border border-accent-blue/40 bg-accent-blue/10 px-3 py-1 text-[11px] text-accent-blue">
            Geo operativo
          </span>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {geohubCatalog.map((map) => (
            <div
              key={map.id}
              className="rounded-2xl border border-border/80 bg-card/60 p-4"
            >
              <div className="h-32 rounded-xl border border-border/80 bg-gradient-to-br from-accent-blue/10 via-card/60 to-accent-amber/10" />
              <div className="mt-3 space-y-2">
                <p className="text-sm font-semibold text-foreground">{map.title}</p>
                <p className="text-xs text-muted-foreground">{map.description}</p>
                <button
                  type="button"
                  className="rounded-full border border-accent-blue/50 bg-accent-blue/10 px-3 py-1 text-[11px] text-accent-blue"
                >
                  Abrir mapa
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <aside className="space-y-4">
        <div className="rounded-2xl border border-border/80 bg-card/60 p-4">
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Padron nacional</p>
          <div className="mt-3 space-y-2 text-xs text-foreground/70">
            <div className="flex items-center justify-between rounded-lg border border-border/80 bg-card/70 px-3 py-2">
              <span>Electores</span>
              <span className="text-accent-blue">
                {padronData.national.region.data.summary.totalElectores.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border/80 bg-card/70 px-3 py-2">
              <span>Mujeres</span>
              <span>{padronData.national.region.data.summary.mujeres.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border/80 bg-card/70 px-3 py-2">
              <span>Hombres</span>
              <span>{padronData.national.region.data.summary.hombres.toLocaleString()}</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card/60 p-4">
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Recomendacion</p>
          <p className="mt-3 text-sm text-foreground/70">
            Priorizar mapas de calor en zonas con alta participacion historica.
          </p>
        </div>
      </aside>
    </div>
  );
}
