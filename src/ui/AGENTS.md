# UI AGENTS

## Alcance
- Sistema visual, componentes y dashboards.
- Estilo war room y consistencia visual.
- Experiencias clave: onboarding, admin, agenda, social.

## Responsabilidades
- Componentes reutilizables y layout consistente.
- Dashboards cliente/admin en `src/app/dashboard/`.
- Estados vacios, errores y loading claros.
- Integrar data adapters sin acoplarse a localStorage.
- Mantener microcopys y labels coherentes por modulo.

## Reglas de implementacion
- Tokens en `src/app/globals.css`.
- Negro dominante con acentos azul/dorado, sin sobrecargar.
- Evitar patrones genericos; UI deliberada y legible.
- Verificar desktop y mobile con `chrome-devtools`.
- Respetar modales/drawers existentes y su jerarquia z-index.
- Evitar hex hardcodeados; preferir utilidades Tailwind y tokens.
 - Para estilos repetibles, usar `src/ui/tokens.ts` y `cn()`.

## Reglas UI base
- Canvas: `bg-background text-foreground`.
- Superficies tier 1: `rounded-2xl border border-zinc-800/80 bg-black/60 p-4`.
- Superficies tier 2: `rounded-xl border border-zinc-800/70 bg-black/70 p-3`.
- Superficies highlight: `rounded-xl border border-amber-500/40 bg-amber-500/10 p-3`.
- Labels: `text-[10px] uppercase tracking-[0.3em] text-zinc-500`.
- Meta: `text-[11px] text-zinc-400`.
- Primario (amber): `rounded-full border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-[11px] uppercase tracking-[0.25em] text-amber-200`.
- Secundario (blue): `rounded-full border border-blue-500/40 bg-blue-500/10 px-4 py-2 text-[11px] uppercase tracking-[0.25em] text-blue-200`.

## Tipos y validacion
- Consumir tipos compartidos; no duplicar modelos.
- Usar tipos desde `src/db/*/types` y `src/onboarding/types`.

## Entregables
- Ajustes de UI y accesibilidad.
- Componentes del onboarding y dashboards coherentes.
- Justificacion de decisiones visuales no obvias.
- Indicaciones de variaciones por rol (admin/cliente/trabajador).

## Estructura del modulo
- `src/ui/onboarding/` componentes del flujo.
- `src/ui/admin/` shells y layout admin.
- `src/ui/agenda/` calendario, board, drawers.
- `src/ui/social/` paneles de insights.

## Skills
- `react-19`, `nextjs-16`, `tailwind-4` (si aplica).

## Resumen esperado
- Cambios visuales, impacto en consistencia y UX.
