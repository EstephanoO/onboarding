"use client";

/* eslint-disable react-hooks/set-state-in-effect */

import { useCallback, useEffect, useMemo, useState } from "react";
import type { InsightsSnapshot } from "@/src/db/social/types";
import { insightsSeed } from "@/src/ui/fixtures/social/insights";
import { useAdminDataContext } from "@/src/onboarding/admin/AdminDataProvider";

type AdminSocialInsightsState = {
  insights: InsightsSnapshot;
  overview: {
    totalPosts: number;
    totalComments: number;
    avgScore: number;
    competitorCount: number;
  };
  refresh: () => Promise<void>;
};

export function useAdminSocialInsights(
  clientId?: string | null,
): AdminSocialInsightsState {
  const context = useAdminDataContext();
  const resolvedClientId = useMemo(
    () => clientId ?? context?.activeClient?.id ?? null,
    [clientId, context?.activeClient?.id],
  );
  const [insights, setInsights] = useState<InsightsSnapshot>(insightsSeed);
  const [overview, setOverview] = useState({
    totalPosts: 0,
    totalComments: 0,
    avgScore: 0,
    competitorCount: 0,
  });

  const refresh = useCallback(async () => {
    if (!resolvedClientId) return;
    try {
      const response = await fetch(
        `/api/admin/social?clientId=${encodeURIComponent(resolvedClientId)}`,
      );
      const data = (await response.json()) as {
        insights: InsightsSnapshot | null;
        overview?: typeof overview;
      };
      if (data.insights) {
        setInsights(data.insights);
      }
      if (data.overview) {
        setOverview(data.overview);
      }
    } catch {
      setInsights(insightsSeed);
      setOverview({
        totalPosts: 0,
        totalComments: 0,
        avgScore: 0,
        competitorCount: 0,
      });
    }
  }, [resolvedClientId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { insights, overview, refresh };
}
