"use client";

import { ThemeToggle } from "@/src/ui/theme/ThemeToggle";
import { ThemeCustomizer } from "@/src/ui/theme/ThemeCustomizer";

export function ThemeHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-12 w-full max-w-6xl items-center justify-end gap-3 px-4 sm:px-6">
        <ThemeToggle />
        <ThemeCustomizer />
      </div>
    </header>
  );
}
