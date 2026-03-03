# UI AGENDA AGENT

## Alcance
- Componentes agenda (calendar, board, drawers, kpis).

## Responsabilidades
- UI pura; sin fetch ni storage.
- Recibir datos desde hooks admin/onboarding.

## Reglas
- Layouts en `src/ui/agenda/layout/`.
- Panels en `src/ui/agenda/panels/`.
- Drawers en `src/ui/agenda/drawers/`.
- Skeletons en `src/ui/agenda/skeletons/`.
- Mantener la clase contenedora `agenda-fullcalendar` para estilos globales.
- Usar tiers de superficie y pills del orquestador.
 - Componentes nuevos deben usar `src/ui/tokens.ts` + `cn()`.
 - No usar hex hardcodeados.
 - CTA async (crear tarea, drawers) debe mostrar loading/disabled.

## Validacion
- `http://localhost:3000/dashboard/admin/agenda`.

## Skills
- `react-19`, `tailwind-4`.
