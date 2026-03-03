"use client";

import type { ReactNode } from "react";
import { createContext, useContext } from "react";
import type { ClientRecord } from "@/src/onboarding/storage/clients";

export type AdminLayoutConfig = {
  kicker?: string;
  title: string;
  subtitle: string;
  action?: ReactNode;
  activeClient?: ClientRecord | null;
  enterClientHref?: string;
  frame?: boolean;
  contentClassName?: string;
  hideHeader?: boolean;
};

export const defaultAdminLayoutConfig: AdminLayoutConfig = {
  kicker: undefined,
  title: "",
  subtitle: "",
  action: undefined,
  activeClient: null,
  enterClientHref: undefined,
  frame: true,
  contentClassName: undefined,
  hideHeader: false,
};

type AdminLayoutContextValue = {
  config: AdminLayoutConfig;
  setConfig: (config: AdminLayoutConfig) => void;
};

export const AdminLayoutContext = createContext<AdminLayoutContextValue | null>(null);

export const useAdminLayout = () => {
  const context = useContext(AdminLayoutContext);
  if (!context) {
    throw new Error("useAdminLayout must be used within AdminLayoutContext");
  }
  return context;
};
