"use client";

import { useCallback, useEffect, useState } from "react";
import { authStorage } from "@/src/auth/storage";
import type { WorkerAgendaItem } from "@/src/worker/types";

type WorkerAgendaState = {
  items: WorkerAgendaItem[];
  isLoading: boolean;
  refresh: () => Promise<void>;
};

export function useWorkerAgenda(): WorkerAgendaState {
  const [items, setItems] = useState<WorkerAgendaItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    const session = authStorage.load();
    if (!session?.userId) {
      setItems([]);
      setIsLoading(false);
      return;
    }
    try {
      setIsLoading(true);
      const response = await fetch(
        `/api/worker/agenda?userId=${encodeURIComponent(session.userId)}`,
      );
      const data = (await response.json()) as { items: WorkerAgendaItem[] };
      setItems(data.items ?? []);
    } catch {
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { items, isLoading, refresh };
}
