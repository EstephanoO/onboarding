"use client";

import type { ReactNode } from "react";

type InsightsGridProps = {
  main: ReactNode;
  aside: ReactNode;
};

export function InsightsGrid({ main, aside }: InsightsGridProps) {
  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_280px]">
      <div>{main}</div>
      {aside}
    </div>
  );
}
