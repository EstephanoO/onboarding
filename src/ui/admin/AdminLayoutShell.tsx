"use client";

import type { ReactNode } from "react";
import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ProtectedRoute } from "@/src/auth/ProtectedRoute";
import type { ClientRecord } from "@/src/onboarding/storage/clients";
import { cn } from "@/src/ui/cn";
import {
  AdminLayoutContext,
  defaultAdminLayoutConfig,
  type AdminLayoutConfig,
} from "@/src/ui/admin/AdminLayoutContext";
import { AdminGlobalSearch } from "@/src/ui/admin/AdminGlobalSearch";
import { AdminLogoutButton } from "@/src/ui/admin/AdminLogoutButton";
import {
  labelMuted,
  metaMuted,
  panelFrame,
  pillBlue,
  surfaceTier1,
  surfaceTier2,
} from "@/src/ui/tokens";

const navItems = [
  { label: "Gestion", href: "/dashboard/admin" },
  { label: "Insights", href: "/dashboard/admin/social" },
  { label: "Agenda", href: "/dashboard/admin/agenda" },
  { label: "GeoHub", href: "/dashboard/admin/geohub" },
];

const getClientName = (client?: ClientRecord | null) => {
  if (!client) return "Selecciona cliente";
  const name = [client.firstName, client.lastName]
    .filter(Boolean)
    .join(" ")
    .trim();
  return name || "Cliente";
};

type AdminLayoutShellProps = {
  children: ReactNode;
};

export function AdminLayoutShell({ children }: AdminLayoutShellProps) {
  const pathname = usePathname();
  const [clientMenuOpen, setClientMenuOpen] = useState(false);
  const [config, setConfig] = useState<AdminLayoutConfig>(
    defaultAdminLayoutConfig,
  );
  const hideHeader = config.hideHeader || pathname === "/dashboard/admin/agenda";
  const value = useMemo(() => ({ config, setConfig }), [config]);

  return (
    <AdminLayoutContext.Provider value={value}>
      <ProtectedRoute requiredRole="admin">
        <div className="min-h-screen bg-background text-foreground">
          <div className="flex min-h-screen flex-col lg:flex-row">
            <aside className="flex w-full flex-col border-b border-border/80 bg-background/95 lg:w-[220px] lg:border-b-0 lg:border-r">
              <div className="border-b border-border/80 px-4 py-3">
                <p className={cn(labelMuted, "tracking-[0.4em]")}>
                  War Room
                </p>
              </div>

              <nav className="flex flex-col gap-1 px-3 py-3 text-sm">
                {navItems.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex items-center justify-between rounded-lg border px-3 py-2 text-[13px] transition",
                        isActive
                          ? cn(pillBlue, "border", "rounded-lg")
                          : "border-transparent text-muted-foreground hover:border-border/80 hover:text-foreground/80",
                      )}
                    >
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </aside>

            <main className="flex flex-1 flex-col bg-background/80">
              {hideHeader ? null : (
                <header className="border-b border-border/80 px-5 py-4">
                  <div className={cn(surfaceTier1, "p-4")}>
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div>
                        {config.kicker ? (
                          <p className={labelMuted}>{config.kicker}</p>
                        ) : null}
                        <h1 className="text-[22px] font-semibold text-foreground">
                          {config.title}
                        </h1>
                        {config.subtitle ? (
                          <p className={metaMuted}>{config.subtitle}</p>
                        ) : null}
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <AdminGlobalSearch />
                        {config.action}
                        <AdminLogoutButton />
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                      <div className="relative flex items-center gap-2 rounded-full border border-border/70 bg-card/50 px-3 py-2">
                        <span className={labelMuted}>Cliente activo</span>
                        <button
                          type="button"
                          onClick={() => setClientMenuOpen((prev) => !prev)}
                          className="rounded-full border border-border/70 bg-card/40 px-3 py-1 text-[11px] text-foreground/80 transition hover:border-accent-amber/40 hover:text-accent-amber"
                        >
                          {getClientName(config.activeClient)}
                        </button>
                        <span className="text-[11px] text-muted-foreground/60">Cambiar</span>
                        {clientMenuOpen && (
                          <div
                            className={cn(
                              "absolute right-0 top-full z-10 mt-2 w-56 p-2 text-[11px] text-muted-foreground shadow-[0_12px_24px_rgba(0,0,0,0.4)]",
                              surfaceTier2,
                              "bg-card/80",
                            )}
                          >
                            <p className={cn(labelMuted, "px-2 py-1")}>
                              Selecciona cliente
                            </p>
                            <button
                              type="button"
                              className="mt-1 flex w-full items-center justify-between rounded-lg border border-transparent px-2 py-2 text-left text-[11px] text-foreground/70 hover:border-accent-amber/40 hover:text-accent-amber"
                            >
                              {getClientName(config.activeClient)}
                              <span className="text-[10px] text-accent-amber">
                                Actual
                              </span>
                            </button>
                            <button
                              type="button"
                              className="mt-1 flex w-full items-center justify-between rounded-lg border border-transparent px-2 py-2 text-left text-[11px] text-foreground/70 hover:border-accent-amber/40 hover:text-accent-amber"
                            >
                              Cambiar cliente
                              <span className="text-[10px] text-muted-foreground">
                                Pronto
                              </span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </header>
              )}

              <div className="flex-1 px-5 py-4">
                {config.frame ? (
                  <div className={`relative overflow-hidden ${panelFrame} p-4`}>
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(37,99,235,0.08),_transparent_60%),radial-gradient(circle_at_bottom,_rgba(234,179,8,0.08),_transparent_65%)]" />
                    <div className="absolute inset-0 bg-[linear-gradient(120deg,_rgba(255,255,255,0.02)_1px,_transparent_1px),linear-gradient(0deg,_rgba(255,255,255,0.02)_1px,_transparent_1px)] bg-[size:48px_48px] opacity-60" />
                    <div className={`relative ${config.contentClassName ?? ""}`}>
                      {children}
                    </div>
                  </div>
                ) : (
                  <div className={config.contentClassName ?? ""}>{children}</div>
                )}
              </div>
            </main>
          </div>
        </div>
      </ProtectedRoute>
    </AdminLayoutContext.Provider>
  );
}
