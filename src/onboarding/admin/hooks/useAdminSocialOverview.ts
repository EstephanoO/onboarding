"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAdminDataContext } from "@/src/onboarding/admin/AdminDataProvider";

type SocialOverview = {
  totalPosts: number;
  totalComments: number;
  avgScore: number;
  competitorCount: number;
};

type AdminSocialOverviewState = {
  overview: SocialOverview;
  refresh: () => void;
};

const emptyOverview: SocialOverview = {
  totalPosts: 0,
  totalComments: 0,
  avgScore: 0,
  competitorCount: 0,
};

export function useAdminSocialOverview(
  clientId?: string | null,
): AdminSocialOverviewState {
  const context = useAdminDataContext();
  const resolvedClientId = useMemo(
    () => clientId ?? context?.activeClient?.id ?? null,
    [clientId, context?.activeClient?.id],
  );
  const [overview, setOverview] = useState<SocialOverview>(emptyOverview);

  const refresh = useCallback(() => {
    if (!resolvedClientId) return;
    fetch(`/api/admin/social?clientId=${encodeURIComponent(resolvedClientId)}`)
      .then(async (response) => {
        const data = (await response.json()) as { overview: SocialOverview | null };
        if (data.overview) {
          setOverview(data.overview);
        }
      })
      .catch(() => {
        setOverview(emptyOverview);
      });
  }, [resolvedClientId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { overview, refresh };
}
