import type { ReactNode } from "react";

type AgendaShellProps = {
  children: ReactNode;
};

export function AgendaShell({ children }: AgendaShellProps) {
  return <div className="relative space-y-4">{children}</div>;
}
