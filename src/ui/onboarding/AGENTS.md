# UI ONBOARDING AGENT

## Alcance
- UI del flujo de onboarding (steps, progress, fondo animado).

## Responsabilidades
- Mantener experiencia inmersiva war room.
- Respetar animaciones y transiciones del flujo.

## Reglas UI onboarding
- Fondo: usar `AnimatedBackground` con gradientes y orbes.
- Titulos: `text-2xl sm:text-3xl md:text-4xl text-white`.
- Subtitulos: `text-base sm:text-lg text-zinc-400`.
- Cards seleccionables: `rounded-2xl border-2 bg-black/60` con estado activo amber.
- CTA primario: pill amber con tracking uppercase.
- Focus-visible: ring amber con offset oscuro.
- Motion: transiciones suaves; respetar `prefers-reduced-motion`.
 - Componentes nuevos deben usar `src/ui/tokens.ts` + `cn()`.
 - No usar hex hardcodeados.
 - Acciones async (siguiente/finalizar) deben mostrar loading/disabled.

## Validacion
- `http://localhost:3000/onboarding`.

## Skills
- `react-19`, `nextjs-16`, `tailwind-4`.
