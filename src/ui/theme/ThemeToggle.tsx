"use client";

import { useEffect, useState } from "react";
import { cn } from "@/src/ui/cn";
import {
  applyThemeClass,
  initializeTheme,
  setStoredTheme,
  themeOptions,
  type ThemeOption,
} from "@/src/ui/theme/themeStorage";

export function ThemeToggle() {
  const [activeTheme, setActiveTheme] = useState<ThemeOption>("dark");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const { theme } = initializeTheme();
    setActiveTheme(theme);
  }, []);

  const buttonBase =
    "rounded-full border px-3 py-1 text-[10px] uppercase tracking-[0.2em] transition";
  const buttonActive = "border-accent-blue/50 bg-accent-blue/10 text-accent-blue";
  const buttonInactive =
    "border-border/70 text-muted-foreground hover:border-border/50 hover:text-foreground/70";

  return (
    <div className="flex items-center gap-2">
      <span className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
        Theme
      </span>
      <div className="flex items-center gap-2">
        {themeOptions.map((theme) => (
          <button
            key={theme}
            type="button"
            onClick={() => {
              applyThemeClass(theme);
              setStoredTheme(theme);
              setActiveTheme(theme);
            }}
            aria-pressed={activeTheme === theme}
            className={cn(buttonBase, activeTheme === theme ? buttonActive : buttonInactive)}
          >
            {theme}
          </button>
        ))}
      </div>
    </div>
  );
}
