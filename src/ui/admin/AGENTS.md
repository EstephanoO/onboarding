# UI ADMIN AGENT

## Alcance
- Shells, layouts y componentes del dashboard admin.
- Experiencia war room en admin.

## Responsabilidades
- Mantener UI pura; no lógica de datos.
- Consumir hooks de onboarding/admin.
- Alinear estilos con `src/app/globals.css`.

## Reglas
- Contenedores viven en `src/app/dashboard/admin/*`.
- UI reusable vive en `src/ui/admin/*`.
- Validacion visual: `http://localhost:3000/dashboard/admin/...`.
- Usar tiers de superficie y pills del orquestador.
 - Componentes nuevos deben usar `src/ui/tokens.ts` + `cn()`.
 - No usar hex hardcodeados.
 - Acciones async deben tener estado loading/disabled.

## UI admin base
- Header: `text-xl font-semibold text-white`.
- Meta labels: `text-[10px] uppercase tracking-[0.3em] text-zinc-500`.
- Chips activos: `border-blue-500/40 bg-blue-500/10 text-blue-200`.
- Chips amber: `border-amber-500/40 bg-amber-500/10 text-amber-200`.
- Frame por defecto: `rounded-2xl border border-zinc-800/70 bg-[#050505] p-4` con overlays de gradiente/grilla.

## Archivos clave
- `src/ui/admin/AdminLayoutContext.tsx`
- `src/ui/admin/AdminLayoutShell.tsx`
- `src/ui/admin/AdminShell.tsx`
- `src/ui/admin/AdminDashboardView.tsx`
- `src/ui/admin/AdminLogoutButton.tsx`

## Skills
- `react-19`, `nextjs-16`, `tailwind-4`.
