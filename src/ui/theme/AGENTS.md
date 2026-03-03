# UI Theme Agent

## Objetivo
- Mantener el sistema de temas consistente en toda la app.
- Controlar presets y personalizacion con CSS variables.
- Evitar estilos hardcodeados fuera de `src/app/globals.css`.

## Arquitectura de temas
- Presets: clases en `src/app/globals.css` (`.dark`, `.light`, `.soft`).
- Toggle: `src/ui/theme/ThemeToggle.tsx` aplica clase en `document.documentElement`.
- Custom overrides: `src/ui/theme/themeStorage.ts` aplica overrides via inline CSS vars.
- UI custom: `src/ui/theme/ThemeCustomizer.tsx` en el header.

## Variables soportadas (custom)
- `--background` (fondo)
- `--foreground` (texto)
- `--card` (superficies)
- `--accent-amber` (acento dorado)
- `--accent-blue` (acento azul)
- `contrast` -> ajusta `--border`, `--input`, `--muted-foreground` con `color-mix`.

## Persistencia
- `theme` en `localStorage` para el preset activo.
- `themeOverrides` en `localStorage` para overrides.
- Al iniciar, `initializeTheme()` aplica preset + overrides.

## Reglas
- No agregar colores hardcodeados en componentes; usar tokens o CSS variables.
- Cualquier nuevo preset se define solo en `src/app/globals.css`.
- UI de personalizacion debe ser compacta y estar en el header.
