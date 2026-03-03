"use client";

/* eslint-disable react-hooks/set-state-in-effect */

import type { ReactNode } from "react";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ClientRecord, ClientStatus } from "@/src/onboarding/storage/clients";

type AdminDataContextValue = {
  clients: ClientRecord[];
  selectedId: string;
  activeClient: ClientRecord | null;
  selectClient: (client: ClientRecord) => void;
  refresh: () => Promise<void>;
  updateStatus: (clientId: string, status: ClientStatus) => Promise<void>;
  removeClient: (clientId: string) => Promise<void>;
  setSelectedId: (clientId: string) => void;
};

const AdminDataContext = createContext<AdminDataContextValue | null>(null);

type AdminDataProviderProps = {
  children: ReactNode;
};

const useAdminClientsState = (enabled: boolean): AdminDataContextValue => {
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [selectedId, setSelectedId] = useState("");

  const refresh = useCallback(async () => {
    if (!enabled) return;
    try {
      const response = await fetch("/api/admin/clients");
      const data = (await response.json()) as { clients: ClientRecord[] };
      setClients(data.clients ?? []);
    } catch {
      setClients([]);
    }
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    void refresh();
  }, [enabled, refresh]);

  useEffect(() => {
    if (!enabled) return;
    if (!selectedId && clients[0]?.id) {
      setSelectedId(clients[0].id);
    }
  }, [clients, enabled, selectedId]);

  const activeClient = useMemo(
    () => clients.find((client) => client.id === selectedId) ?? clients[0] ?? null,
    [clients, selectedId],
  );

  const selectClient = useCallback((client: ClientRecord) => {
    if (!enabled) return;
    setSelectedId(client.id);
  }, [enabled]);

  const updateStatus = useCallback(
    async (clientId: string, status: ClientStatus) => {
      if (!enabled) return;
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
    [enabled],
  );

  const removeClient = useCallback(
    async (clientId: string) => {
      if (!enabled) return;
      setClients((prev) => prev.filter((client) => client.id !== clientId));
      setSelectedId((prev) => (prev === clientId ? "" : prev));
      try {
        await fetch(`/api/admin/clients/${clientId}`, { method: "DELETE" });
      } catch {
        return;
      }
    },
    [enabled],
  );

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
};

export function AdminDataProvider({ children }: AdminDataProviderProps) {
  const value = useAdminClientsState(true);
  return <AdminDataContext.Provider value={value}>{children}</AdminDataContext.Provider>;
}

export const useAdminDataContext = () => useContext(AdminDataContext);
