"use client";

import type { ReactNode } from "react";

type InsightsLayoutProps = {
  children: ReactNode;
};

export function InsightsLayout({ children }: InsightsLayoutProps) {
  return <div className="mx-auto flex w-full max-w-6xl flex-col gap-4">{children}</div>;
}
