# UI SOCIAL AGENT

## Alcance
- UI de insights, grids y paneles sociales.

## Responsabilidades
- Render UI + estados locales.
- Consumir datos desde hooks admin/onboarding.

## Reglas
- Fixtures UI viven en `src/ui/fixtures/`.
- Sin lógica de queries ni transformaciones DB.
- Evitar hex hardcodeados; usar tokens Tailwind y tiers de superficie.
- Tabs y filtros usan pills con tracking uppercase.
 - Componentes nuevos deben usar `src/ui/tokens.ts` + `cn()`.
 - Acciones async (refresh/config) deben tener loading/disabled.

## Validacion
- `http://localhost:3000/dashboard/admin/social`.

## Skills
- `react-19`, `tailwind-4`.
