"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ProtectedRoute } from "@/src/auth/ProtectedRoute";
import { authStorage } from "@/src/auth/storage";
import { getSessionLabel } from "@/src/auth/session";
import { useWorkerAgenda } from "@/src/worker/hooks/useWorkerAgenda";

export function WorkerDashboardView() {
  const router = useRouter();
  const session = getSessionLabel();
  const { items, isLoading, refresh } = useWorkerAgenda();
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const kpis = useMemo(() => {
    const now = new Date();
    const todayKey = now.toDateString();
    const today = items.filter((item) => {
      const date = item.startAt ?? item.dueAt;
      return date ? new Date(date).toDateString() === todayKey : false;
    }).length;
    const overdue = items.filter((item) => item.status === "overdue").length;
    const inProgress = items.filter((item) => item.status === "in_progress").length;
    return [
      { label: "Hoy", value: today, helper: "Activas" },
      { label: "En curso", value: inProgress, helper: "Operativas" },
      { label: "Atrasadas", value: overdue, helper: "Criticas" },
      { label: "Total", value: items.length, helper: "Asignadas" },
    ];
  }, [items]);

  const handleStatus = async (id: string, status: "done" | "in_progress") => {
    if (updatingId) return;
    setUpdatingId(id);
    try {
      await fetch("/api/worker/agenda", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      await refresh();
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <ProtectedRoute requiredRole="worker">
      <div className="min-h-screen bg-background text-foreground px-6 py-10">
        <div className="mx-auto max-w-5xl space-y-6">
          <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">War Room</p>
              <h1 className="text-3xl font-semibold text-foreground sm:text-4xl">
                Centro de operadores
              </h1>
              <p className="text-sm text-muted-foreground">
                Prioriza tareas asignadas y actualiza tu estado operativo.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {session && (
                <span className="rounded-full border border-border/80 bg-card/40 px-3 py-1 text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  {session.email}
                </span>
              )}
              <button
                type="button"
                onClick={() => refresh()}
                className="rounded-full border border-accent-blue/40 bg-accent-blue/10 px-4 py-2 text-[11px] uppercase tracking-[0.25em] text-accent-blue"
              >
                Actualizar
              </button>
              <button
                type="button"
                onClick={() => {
                  authStorage.clear();
                  router.push("/login");
                }}
                className="rounded-full border border-border/80 px-4 py-2 text-[11px] uppercase tracking-[0.25em] text-muted-foreground"
              >
                Salir
              </button>
            </div>
          </header>

          <div className="grid gap-3 md:grid-cols-4">
            {kpis.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-border/80 bg-card/50 p-4"
              >
                <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
                  {item.label}
                </p>
                <p className="text-2xl font-semibold text-foreground">{item.value}</p>
                <p className="text-[11px] text-muted-foreground">{item.helper}</p>
              </div>
            ))}
          </div>

          <section className="rounded-2xl border border-border/80 bg-card/60 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
                  Agenda asignada
                </p>
                <h2 className="text-lg text-foreground">Tus tareas activas</h2>
              </div>
              <span className="text-xs text-muted-foreground">
                {isLoading ? "Cargando..." : `${items.length} tareas`}
              </span>
            </div>
            <div className="mt-4 space-y-3">
              {isLoading ? (
                <div className="rounded-xl border border-dashed border-border/70 bg-card/50 p-4 text-sm text-muted-foreground">
                  Cargando agenda...
                </div>
              ) : items.length ? (
                items.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-border/70 bg-card/70 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-foreground">{item.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {item.clientName} · {item.listName}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.2em]">
                        <span className="rounded-full border border-accent-amber/40 bg-accent-amber/10 px-2 py-1 text-accent-amber">
                          {item.impact}
                        </span>
                        <span className="rounded-full border border-accent-blue/40 bg-accent-blue/10 px-2 py-1 text-accent-blue">
                          {item.kind}
                        </span>
                        <span className="rounded-full border border-border/70 px-2 py-1 text-muted-foreground">
                          {item.status}
                        </span>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleStatus(item.id, "in_progress")}
                        disabled={updatingId === item.id}
                        className="rounded-full border border-accent-blue/40 bg-accent-blue/10 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-accent-blue disabled:opacity-60"
                      >
                        En curso
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStatus(item.id, "done")}
                        disabled={updatingId === item.id}
                        className="rounded-full border border-accent-amber/40 bg-accent-amber/10 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-accent-amber disabled:opacity-60"
                      >
                        Marcar hecho
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-xl border border-dashed border-border/70 bg-card/50 p-4 text-sm text-muted-foreground">
                  Sin tareas asignadas.
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </ProtectedRoute>
  );
}
