export const themeOptions = ["dark", "light", "soft"] as const;

export type ThemeOption = (typeof themeOptions)[number];

export type ThemeOverrides = {
  background?: string;
  foreground?: string;
  card?: string;
  accentAmber?: string;
  accentBlue?: string;
  contrast?: string;
};

const themeStorageKey = "theme";
const themeOverridesKey = "themeOverrides";

const defaultTheme: ThemeOption = "dark";

const overrideVariableMap: Record<keyof Omit<ThemeOverrides, "contrast">, string> = {
  background: "--background",
  foreground: "--foreground",
  card: "--card",
  accentAmber: "--accent-amber",
  accentBlue: "--accent-blue",
};

export const isThemeOption = (value: string | null): value is ThemeOption =>
  themeOptions.includes(value as ThemeOption);

export const getStoredTheme = () => {
  if (typeof window === "undefined") return defaultTheme;
  const stored = window.localStorage.getItem(themeStorageKey);
  return isThemeOption(stored) ? stored : defaultTheme;
};

export const setStoredTheme = (theme: ThemeOption) => {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(themeStorageKey, theme);
};

export const applyThemeClass = (theme: ThemeOption) => {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.remove(...themeOptions);
  root.classList.add(theme);
};

const normalizeOverrides = (overrides: ThemeOverrides) => {
  const normalized: ThemeOverrides = {};
  (Object.keys(overrides) as Array<keyof ThemeOverrides>).forEach((key) => {
    const value = overrides[key];
    if (value) {
      normalized[key] = value;
    }
  });
  return normalized;
};

export const getStoredOverrides = (): ThemeOverrides => {
  if (typeof window === "undefined") return {};
  const stored = window.localStorage.getItem(themeOverridesKey);
  if (!stored) return {};
  try {
    const parsed = JSON.parse(stored) as ThemeOverrides;
    return parsed ?? {};
  } catch {
    return {};
  }
};

export const setStoredOverrides = (overrides: ThemeOverrides) => {
  if (typeof window === "undefined") return;
  const normalized = normalizeOverrides(overrides);
  window.localStorage.setItem(themeOverridesKey, JSON.stringify(normalized));
};

export const clearStoredOverrides = () => {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(themeOverridesKey);
};

export const applyThemeOverrides = (overrides: ThemeOverrides) => {
  if (typeof document === "undefined") return;
  const root = document.documentElement;

  (Object.keys(overrideVariableMap) as Array<keyof Omit<ThemeOverrides, "contrast">>).forEach(
    (key) => {
      const cssVar = overrideVariableMap[key];
      const value = overrides[key];
      if (value) {
        root.style.setProperty(cssVar, value);
      } else {
        root.style.removeProperty(cssVar);
      }
    },
  );

  if (overrides.contrast) {
    const contrastValue = overrides.contrast;
    const mixed = `color-mix(in oklch, var(--foreground) ${contrastValue}, var(--background))`;
    root.style.setProperty("--border", mixed);
    root.style.setProperty("--input", mixed);
    root.style.setProperty("--muted-foreground", mixed);
  } else {
    root.style.removeProperty("--border");
    root.style.removeProperty("--input");
    root.style.removeProperty("--muted-foreground");
  }
};

export const initializeTheme = () => {
  if (typeof window === "undefined") {
    return { theme: defaultTheme, overrides: {} as ThemeOverrides };
  }
  const theme = getStoredTheme();
  const overrides = getStoredOverrides();
  applyThemeClass(theme);
  applyThemeOverrides(overrides);
  return { theme, overrides };
};
