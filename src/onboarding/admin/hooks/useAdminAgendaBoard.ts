"use client";

/* eslint-disable react-hooks/set-state-in-effect */

import { useCallback, useEffect, useMemo, useState } from "react";
import type { TaskBoard } from "@/src/db/agenda/storage";
import { useAdminDataContext } from "@/src/onboarding/admin/AdminDataProvider";

type AdminAgendaBoardState = {
  board: TaskBoard | null;
  operators: Array<{ id: string; name: string }>;
  refresh: () => Promise<void>;
};

export function useAdminAgendaBoard(clientId?: string | null): AdminAgendaBoardState {
  const context = useAdminDataContext();
  const resolvedClientId = useMemo(
    () => clientId ?? context?.activeClient?.id ?? null,
    [clientId, context?.activeClient?.id],
  );
  const [board, setBoard] = useState<TaskBoard | null>(null);
  const [operators, setOperators] = useState<Array<{ id: string; name: string }>>([]);

  const refresh = useCallback(async () => {
    if (!resolvedClientId) return;
    try {
      const response = await fetch(
        `/api/admin/agenda?clientId=${encodeURIComponent(resolvedClientId)}`,
      );
      const data = (await response.json()) as {
        board: TaskBoard | null;
        operators?: Array<{ id: string; name: string }>;
      };
      setBoard(data.board);
      setOperators(data.operators ?? []);
    } catch {
      setBoard(null);
      setOperators([]);
    }
  }, [resolvedClientId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { board, operators, refresh };
}
