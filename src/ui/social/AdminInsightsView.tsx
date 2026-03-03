"use client";

import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  defaultAdminLayoutConfig,
  useAdminLayout,
} from "@/src/ui/admin/AdminLayoutContext";
import { insightsPanelKeys } from "@/src/ui/fixtures/social/insights";
import type { InsightsPanelKey } from "@/src/db/social/types";
import { InsightsActionPanel } from "@/src/ui/social/InsightsActionPanel";
import { InsightsGrid } from "@/src/ui/social/InsightsGrid";
import { InsightsKpiGrid } from "@/src/ui/social/InsightsKpiGrid";
import { InsightsNavCards } from "@/src/ui/social/InsightsNavCards";
import { useAdminClients } from "@/src/onboarding/admin/hooks/useAdminClients";
import { useAdminSocialInsights } from "@/src/onboarding/admin/hooks/useAdminSocialInsights";
import { pillBlue } from "@/src/ui/tokens";
import { InsightsPageSkeleton } from "@/src/ui/social/skeletons/InsightsPageSkeleton";

const InsightsMainPanel = lazy(() =>
  import("@/src/ui/social/InsightsMainPanel").then((mod) => ({
    default: mod.InsightsMainPanel,
  })),
);

const InsightsConfigModal = lazy(() =>
  import("@/src/ui/social/InsightsConfigModal").then((mod) => ({
    default: mod.InsightsConfigModal,
  })),
);

export function AdminInsightsView() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [configOpen, setConfigOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { setConfig } = useAdminLayout();
  const { clients } = useAdminClients();
  const activeClient = clients[0] ?? null;
  const { insights, refresh } = useAdminSocialInsights(activeClient?.id);
  const panel = useMemo<InsightsPanelKey>(() => {
    const value = searchParams.get("panel") ?? "overview";
    return insightsPanelKeys.has(value as InsightsPanelKey)
      ? (value as InsightsPanelKey)
      : "overview";
  }, [searchParams]);

  useEffect(() => {
    setConfig({
      ...defaultAdminLayoutConfig,
      kicker: "War Room / Social",
      title: "Insights",
      subtitle: "Inteligencia social y puntos de accion.",
      activeClient,
      enterClientHref: activeClient ? "/dashboard" : undefined,
      action: (
        <button
          type="button"
          onClick={() => setConfigOpen(true)}
          className={`${pillBlue} px-3 py-1 text-[11px]`}
        >
          Configuracion
        </button>
      ),
    });

    return () => setConfig(defaultAdminLayoutConfig);
  }, [activeClient, setConfig]);

  const setPanel = (key: InsightsPanelKey) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("panel", key);
    router.replace(`?${params.toString()}`);
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refresh();
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <>
      <InsightsKpiGrid insights={insights} />
      <InsightsNavCards panel={panel} onSelect={setPanel} insights={insights} />
      <InsightsGrid
        main={
          <Suspense fallback={<InsightsPageSkeleton />}>
            <InsightsMainPanel panel={panel} insights={insights} />
          </Suspense>
        }
        aside={<InsightsActionPanel insights={insights} />}
      />
      <Suspense fallback={null}>
        <InsightsConfigModal
          open={configOpen}
          onClose={() => setConfigOpen(false)}
          onRefresh={handleRefresh}
          isRefreshing={isRefreshing}
        />
      </Suspense>
    </>
  );
}
