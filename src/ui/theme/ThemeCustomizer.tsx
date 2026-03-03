"use client";

import { useEffect, useState } from "react";
import { cn } from "@/src/ui/cn";
import { labelMuted, surfaceTier2 } from "@/src/ui/tokens";
import {
  applyThemeOverrides,
  clearStoredOverrides,
  getStoredOverrides,
  setStoredOverrides,
  type ThemeOverrides,
} from "@/src/ui/theme/themeStorage";

const contrastDefault = 18;

const colorFields: Array<{
  key: keyof Omit<ThemeOverrides, "contrast">;
  label: string;
  description: string;
  cssVar: string;
}> = [
  { key: "background", label: "Fondo", description: "Base", cssVar: "--background" },
  { key: "foreground", label: "Texto", description: "Principal", cssVar: "--foreground" },
  { key: "card", label: "Superficie", description: "Cards", cssVar: "--card" },
  { key: "accentAmber", label: "Acento A", description: "Dorado", cssVar: "--accent-amber" },
  { key: "accentBlue", label: "Acento B", description: "Azul", cssVar: "--accent-blue" },
];

export function ThemeCustomizer() {
  const [isOpen, setIsOpen] = useState(false);
  const [overrides, setOverrides] = useState<ThemeOverrides>({});
  const [currentValues, setCurrentValues] = useState<ThemeOverrides>({});

  useEffect(() => {
    if (typeof window === "undefined") return;
    const stored = getStoredOverrides();
    setOverrides(stored);
    applyThemeOverrides(stored);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    if (typeof window === "undefined") return;
    const styles = window.getComputedStyle(document.documentElement);
    const nextValues: ThemeOverrides = {
      background: styles.getPropertyValue("--background").trim(),
      foreground: styles.getPropertyValue("--foreground").trim(),
      card: styles.getPropertyValue("--card").trim(),
      accentAmber: styles.getPropertyValue("--accent-amber").trim(),
      accentBlue: styles.getPropertyValue("--accent-blue").trim(),
    };
    setCurrentValues(nextValues);
  }, [isOpen]);

  const contrastValue = overrides.contrast
    ? Number.parseInt(overrides.contrast, 10)
    : contrastDefault;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="rounded-full border border-border/70 bg-card/60 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition hover:border-border/50 hover:text-foreground/70"
      >
        Personalizar
      </button>
      {isOpen ? (
        <div
          className={cn(
            surfaceTier2,
            "absolute right-0 top-full z-40 mt-2 w-80 p-3 text-[11px] text-foreground/70 shadow-[0_18px_40px_rgba(0,0,0,0.45)]",
          )}
        >
          <div className="flex items-center justify-between">
            <p className={labelMuted}>Theme custom</p>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-full border border-border/70 px-2 py-1 text-[9px] uppercase tracking-[0.2em] text-muted-foreground"
            >
              Cerrar
            </button>
          </div>
          <div className="mt-3 space-y-3">
            {colorFields.map((field) => (
              <div key={field.key} className="rounded-xl border border-border/70 bg-card/60 px-3 py-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                      {field.label}
                    </p>
                    <p className="text-[11px] text-foreground/60">
                      {field.description}
                    </p>
                  </div>
                  <span className="text-[10px] text-muted-foreground/70">{field.cssVar}</span>
                </div>
                <input
                  type="text"
                  value={overrides[field.key] ?? ""}
                  placeholder={currentValues[field.key] ?? ""}
                  onChange={(event) => {
                    const value = event.target.value.trim();
                    const nextOverrides = {
                      ...overrides,
                      [field.key]: value || undefined,
                    };
                    setOverrides(nextOverrides);
                    setStoredOverrides(nextOverrides);
                    applyThemeOverrides(nextOverrides);
                  }}
                  className="mt-2 w-full rounded-lg border border-border/70 bg-background/60 px-2 py-1 text-[11px] text-foreground placeholder:text-muted-foreground/70 focus:outline-none"
                />
              </div>
            ))}
            <div className="rounded-xl border border-border/70 bg-card/60 px-3 py-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                    Contraste
                  </p>
                  <p className="text-[11px] text-foreground/60">Bordes y texto muted</p>
                </div>
                <span className="text-[11px] text-foreground/70">{contrastValue}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={40}
                step={1}
                value={contrastValue}
                onChange={(event) => {
                  const value = event.target.value;
                  const nextOverrides = {
                    ...overrides,
                    contrast: `${value}%`,
                  };
                  setOverrides(nextOverrides);
                  setStoredOverrides(nextOverrides);
                  applyThemeOverrides(nextOverrides);
                }}
                className="mt-2 w-full"
                style={{ accentColor: "var(--color-accent-blue)" }}
              />
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setOverrides({});
              clearStoredOverrides();
              applyThemeOverrides({});
            }}
            className="mt-3 w-full rounded-full border border-border/70 px-3 py-2 text-[10px] uppercase tracking-[0.25em] text-muted-foreground transition hover:border-border/50 hover:text-foreground/80"
          >
            Reset custom
          </button>
        </div>
      ) : null}
    </div>
  );
}
