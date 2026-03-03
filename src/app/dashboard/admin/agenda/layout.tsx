import type { ReactNode } from "react";
import { AgendaShell } from "@/src/ui/agenda/layout/AgendaShell";

type AgendaLayoutProps = {
  children: ReactNode;
};

export default function AgendaLayout({ children }: AgendaLayoutProps) {
  return <AgendaShell>{children}</AgendaShell>;
}
