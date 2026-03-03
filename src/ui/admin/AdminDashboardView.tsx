"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { padronData } from "@/src/db/constants/padron";
import {
  defaultAdminLayoutConfig,
  useAdminLayout,
} from "@/src/ui/admin/AdminLayoutContext";
import { useAdminClients } from "@/src/onboarding/admin/hooks/useAdminClients";
import { useAdminAgendaBoard } from "@/src/onboarding/admin/hooks/useAdminAgendaBoard";
import { useAdminSocialOverview } from "@/src/onboarding/admin/hooks/useAdminSocialOverview";
import type { ClientRecord, ClientStatus } from "@/src/onboarding/storage/clients";

const formatLabel = (value?: string | null) => {
  if (value && value.trim() !== "") return value;
  return "Sin datos";
};

const formatDate = (value?: string | null) => {
  if (!value) return "Sin fecha";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const Spinner = ({ className }: { className?: string }) => (
  <span
    aria-hidden="true"
    className={`h-3 w-3 animate-spin rounded-full border border-current border-t-transparent ${
      className ?? ""
    }`}
  />
);

export function AdminDashboardView() {
  const {
    clients,
    activeClient,
    selectClient,
    updateStatus,
    removeClient,
  } = useAdminClients();
  const { board: agendaBoard } = useAdminAgendaBoard(activeClient?.id);
  const { overview: socialOverview } = useAdminSocialOverview(activeClient?.id);
  const [selectingClientId, setSelectingClientId] = useState<string | null>(null);
  const [statusPending, setStatusPending] = useState<{
    clientId: string;
    status: ClientStatus;
  } | null>(null);
  const [deletePendingId, setDeletePendingId] = useState<string | null>(null);

  const agendaOverview = useMemo(() => {
    const lists = agendaBoard?.lists ?? [];
    const tasks = lists.flatMap((list) => list.cards ?? []);
    const now = new Date();
    const todayKey = now.toDateString();
    const priorityCount = tasks.filter((task) =>
      task.date ? new Date(task.date) < now : false,
    ).length;
    const inProgressCount = tasks.filter((task) => {
      if (!task.date) return false;
      return new Date(task.date).toDateString() === todayKey;
    }).length;
    const watchCount = tasks.filter((task) => task.kind === "evento").length;
    const meetingsCount = tasks.filter((task) => task.kind === "reunion").length;

    return {
      priorityCount,
      inProgressCount,
      watchCount,
      meetingsCount,
      calendarFocus: "Semana actual",
    };
  }, [agendaBoard]);

  const geohubOverview = useMemo(() => {
    const mapUpdates = [
      { title: "Mapa de calor electoral", summary: "Actualizado con densidad urbana" },
      { title: "Riesgo politico", summary: "Alertas por caida de preferencia" },
    ];
    return {
      mapCount: 3,
      lastPadronUpdate: padronData.fetchedAt,
      mapUpdates,
    };
  }, []);

  const handleSelectClient = (client: ClientRecord) => {
    setSelectingClientId(client.id);
    selectClient(client);
  };

  const handleStatusUpdate = async (clientId: string, status: ClientStatus) => {
    setStatusPending({ clientId, status });
    try {
      await updateStatus(clientId, status);
    } finally {
      setStatusPending((prev) =>
        prev?.clientId === clientId && prev.status === status ? null : prev,
      );
    }
  };

  const handleDelete = async (clientId: string) => {
    if (typeof window !== "undefined") {
      const ok = window.confirm("Seguro que deseas eliminar este cliente?");
      if (!ok) return;
    }
    setDeletePendingId(clientId);
    try {
      await removeClient(clientId);
    } finally {
      setDeletePendingId((prev) => (prev === clientId ? null : prev));
    }
  };

  const { setConfig } = useAdminLayout();

  useEffect(() => {
    setConfig({
      ...defaultAdminLayoutConfig,
      kicker: "War Room / Admin",
      title: "Gestion",
      subtitle: "Administra clientes y tableros activos.",
      activeClient,
      enterClientHref: activeClient ? "/dashboard" : undefined,
    });

    return () => setConfig(defaultAdminLayoutConfig);
  }, [activeClient, setConfig]);

  useEffect(() => {
    if (!selectingClientId) return undefined;
    if (activeClient?.id !== selectingClientId) return undefined;
    const timeout = window.setTimeout(() => setSelectingClientId(null), 350);
    return () => window.clearTimeout(timeout);
  }, [activeClient?.id, selectingClientId]);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
      <section className="space-y-4">
        <div className="grid gap-4">
          {clients.map((client) => {
            const isActive = client.id === activeClient?.id;
            const name = `${client.firstName || ""} ${client.lastName || ""}`.trim();
            const isSelecting = selectingClientId === client.id;
            const isStatusPending = statusPending?.clientId === client.id;
            const isDeletePending = deletePendingId === client.id;
            return (
              <div
                key={client.id}
                className={`rounded-2xl border px-5 py-4 text-left transition ${
                  isActive
                    ? "border-accent-blue/60 bg-accent-blue/10"
                    : "border-border/80 bg-card/60"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => handleSelectClient(client)}
                    disabled={isSelecting || isDeletePending}
                    className="flex items-start gap-3 text-left disabled:cursor-not-allowed"
                  >
                    <div className="space-y-1">
                      <p className="text-base font-semibold text-foreground">
                        {formatLabel(name)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatLabel(client.politicalParty)} · {formatLabel(client.politicalRole)}
                      </p>
                      <p className="text-[11px] text-muted-foreground/70">
                        {formatLabel(client.residence)} · {formatLabel(client.politicalLevel)}
                      </p>
                    </div>
                    {isSelecting ? (
                      <Spinner className={isActive ? "text-accent-blue" : "text-muted-foreground"} />
                    ) : null}
                  </button>
                  <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.2em]">
                    <button
                      type="button"
                      onClick={() => handleStatusUpdate(client.id, "activo")}
                      disabled={isStatusPending}
                      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 transition disabled:cursor-not-allowed disabled:opacity-50 ${
                        client.status === "activo"
                          ? "border-accent-blue/50 bg-accent-blue/10 text-accent-blue"
                          : "border-border/80 text-muted-foreground"
                      }`}
                    >
                      {statusPending?.clientId === client.id &&
                      statusPending.status === "activo" ? (
                        <Spinner className="text-accent-blue" />
                      ) : null}
                      Activo
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStatusUpdate(client.id, "inactivo")}
                      disabled={isStatusPending}
                      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 transition disabled:cursor-not-allowed disabled:opacity-50 ${
                        client.status === "inactivo"
                          ? "border-accent-amber/50 bg-accent-amber/10 text-accent-amber"
                          : "border-border/80 text-muted-foreground"
                      }`}
                    >
                      {statusPending?.clientId === client.id &&
                      statusPending.status === "inactivo" ? (
                        <Spinner className="text-accent-amber" />
                      ) : null}
                      Inactivo
                    </button>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-[11px] text-muted-foreground">
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-full border border-border/80 bg-card/60 px-3 py-1">
                      Estrategia: {formatLabel(client.primaryStrategy)}
                    </span>
                    <span className="rounded-full border border-border/80 bg-card/60 px-3 py-1">
                      Actualizado: {formatDate(client.lastUpdated || client.createdAt)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSelectClient(client)}
                      disabled={isSelecting || isDeletePending}
                      className="rounded-full border border-border/80 px-3 py-1 text-[11px] text-muted-foreground transition hover:border-border/70 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(client.id)}
                      disabled={isDeletePending}
                      className="inline-flex items-center gap-2 rounded-full border border-accent-amber/30 px-3 py-1 text-[11px] text-accent-amber transition hover:border-accent-amber/70 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isDeletePending ? <Spinner className="text-accent-amber" /> : null}
                      Eliminar
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <aside className="space-y-4">
        <div className="rounded-2xl border border-border/80 bg-card/60 p-4">
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Agenda</p>
          <div className="mt-3 space-y-2 text-xs text-foreground/70">
            <div className="rounded-xl border border-border/80 bg-card/70 px-3 py-3">
              <p className="text-sm text-foreground">
                {agendaOverview.priorityCount} prioritarios · {agendaOverview.inProgressCount} en curso
              </p>
              <p className="text-[11px] text-muted-foreground">
                {agendaOverview.watchCount} en observacion · {agendaOverview.meetingsCount} reuniones
              </p>
              <p className="text-[11px] text-muted-foreground/70">{agendaOverview.calendarFocus}</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card/60 p-4">
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Social</p>
          <div className="mt-3 grid gap-3 text-xs text-foreground/70">
            <div className="flex items-center justify-between rounded-xl border border-border/80 bg-card/70 px-3 py-3">
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Actividad</p>
                <p className="text-sm text-foreground">
                  {socialOverview.totalPosts} posts · {socialOverview.totalComments} comentarios
                </p>
              </div>
              <span className="rounded-full border border-accent-amber/40 bg-accent-amber/10 px-3 py-1 text-[11px] text-accent-amber">
                {socialOverview.avgScore}% reputacion
              </span>
            </div>
            <div className="rounded-xl border border-border/80 bg-card/70 px-3 py-3">
              <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Radar competitivo</p>
              <p className="mt-2 text-sm text-foreground">
                {socialOverview.competitorCount} contrincantes activos
              </p>
              <p className="text-[11px] text-muted-foreground">Comparativa por plataforma</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card/60 p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">GeoHub</p>
            <span className="text-[10px] uppercase tracking-[0.3em] text-accent-blue">
              {geohubOverview.mapCount} mapas
            </span>
          </div>
          <div className="mt-3 space-y-2 text-xs text-foreground/70">
            {geohubOverview.mapUpdates.map((item) => (
              <Link
                key={item.title}
                href="/dashboard/admin/geohub"
                className="flex items-center justify-between rounded-xl border border-border/80 bg-card/70 px-3 py-3 text-left transition hover:border-accent-blue/40"
              >
                <div>
                  <p className="text-sm text-foreground">{item.title}</p>
                  <p className="text-[11px] text-muted-foreground">{item.summary}</p>
                </div>
                <span className="text-[10px] uppercase tracking-[0.3em] text-accent-blue">
                  Abrir
                </span>
              </Link>
            ))}
            <p className="text-[11px] text-muted-foreground">
              Padron {formatDate(geohubOverview.lastPadronUpdate)}
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}
