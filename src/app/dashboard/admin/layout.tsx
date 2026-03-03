"use client";

import type { ReactNode } from "react";
import { AdminLayoutShell } from "@/src/ui/admin/AdminLayoutShell";
import { AdminDataProvider } from "@/src/onboarding/admin/AdminDataProvider";

type AdminLayoutProps = {
  children: ReactNode;
};

export default function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <AdminDataProvider>
      <AdminLayoutShell>{children}</AdminLayoutShell>
    </AdminDataProvider>
  );
}
