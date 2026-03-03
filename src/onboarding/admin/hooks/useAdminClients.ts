"use client";

/* eslint-disable react-hooks/set-state-in-effect */

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ClientRecord, ClientStatus } from "@/src/onboarding/storage/clients";
import { useAdminDataContext } from "@/src/onboarding/admin/AdminDataProvider";

type AdminClientsState = {
  clients: ClientRecord[];
  selectedId: string;
  activeClient: ClientRecord | null;
  selectClient: (client: ClientRecord) => void;
  refresh: () => Promise<void>;
  updateStatus: (clientId: string, status: ClientStatus) => Promise<void>;
  removeClient: (clientId: string) => Promise<void>;
  setSelectedId: (clientId: string) => void;
};

export function useAdminClients(): AdminClientsState {
  const context = useAdminDataContext();
  const useFallback = !context;
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [selectedId, setSelectedId] = useState("");

  const refresh = useCallback(async () => {
    if (!useFallback) return;
    try {
      const response = await fetch("/api/admin/clients");
      const data = (await response.json()) as { clients: ClientRecord[] };
      setClients(data.clients ?? []);
    } catch {
      setClients([]);
    }
  }, [useFallback]);

  useEffect(() => {
    if (!useFallback) return;
    void refresh();
  }, [refresh, useFallback]);

  useEffect(() => {
    if (!useFallback) return;
    if (!selectedId && clients[0]?.id) {
      setSelectedId(clients[0].id);
    }
  }, [clients, selectedId, useFallback]);

  const activeClient = useMemo(
    () => clients.find((client) => client.id === selectedId) ?? clients[0] ?? null,
    [clients, selectedId],
  );

  const selectClient = useCallback((client: ClientRecord) => {
    if (!useFallback) return;
    setSelectedId(client.id);
  }, [useFallback]);

  const updateStatus = useCallback(
    async (clientId: string, status: ClientStatus) => {
      if (!useFallback) return;
      setClients((prev) =>
        prev.map((client) =>
          client.id === clientId
            ? { ...client, status, lastUpdated: new Date().toISOString() }
            : client,
        ),
      );
      try {
        await fetch(`/api/admin/clients/${clientId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        });
      } catch {
        return;
      }
    },
    [useFallback],
  );

  const removeClient = useCallback(
    async (clientId: string) => {
      if (!useFallback) return;
      setClients((prev) => prev.filter((client) => client.id !== clientId));
      setSelectedId((prev) => (prev === clientId ? "" : prev));
      try {
        await fetch(`/api/admin/clients/${clientId}`, { method: "DELETE" });
      } catch {
        return;
      }
    },
    [useFallback],
  );
  if (context) {
    return {
      ...context,
      refresh: async () => {
        await context.refresh();
      },
    };
  }

  return {
    clients,
    selectedId,
    activeClient,
    selectClient,
    refresh,
    updateStatus,
    removeClient,
    setSelectedId,
  };
}
