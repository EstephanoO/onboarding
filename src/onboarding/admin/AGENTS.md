# ONBOARDING ADMIN AGENT

## Alcance
- Datos y operaciones admin del onboarding (clientes, perfiles, overview).
- Provider y hooks de admin para dashboards.

## Responsabilidades
- Orquestar lectura/escritura de perfiles y clientes.
- Evitar fetch duplicados usando providers en layouts.
- Mantener consistencia con schemas de `src/onboarding/schema.ts`.

## Reglas
- No tocar UI directamente; coordinar con `src/ui/admin/AGENTS.md`.
- Requests siempre a `/api/admin/*`.
- Validaciones con Zod antes de persistir.

## Archivos clave
- `src/onboarding/admin/AdminDataProvider.tsx`
- `src/onboarding/admin/hooks/useAdminClients.ts`
- `src/onboarding/admin/hooks/useAdminAgendaBoard.ts`
- `src/onboarding/admin/hooks/useAdminSocialOverview.ts`
- `src/onboarding/admin/hooks/useAdminSocialInsights.ts`

## Skills
- `react-19`, `nextjs-16`, `zod-4`, `typescript`.
