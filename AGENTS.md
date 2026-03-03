# AGENTS

Marco de trabajo para desarrollo con agentes y skills en este repositorio.

## Principios
- Arquitectura modular y agnostica: no depender de DB especifica.
- Prioridad funcional: onboarding completo antes de nuevos flujos.
- Tipos y validaciones con Zod compartidos en toda la app.
- UI coherente, moderna y estilo war room (negro base, azul y dorado).
- Documentar decisiones no obvias en el contexto del codigo.

## Reglas de arquitectura (creacion de archivos)
- `src/app/` solo contenedores (page/layout/route). Sin logica de dominio ni UI reusable.
- UI reusable vive en `src/ui/` y consume datos via hooks/props.
- Dominio de onboarding vive en `src/onboarding/` (schema/config/services/storage/hooks/admin).
- Datos y contratos viven en `src/db/` (sin dependencias UI).
- Autenticacion en `src/auth/`.
- Hooks de dominio en `src/<dominio>/hooks/` (prefijo `use` obligatorio).
- Transformaciones/mappers en `src/<dominio>/services/`.
- Validaciones Zod en `src/<dominio>/schema.ts`.
- Evitar imports cruzados entre dominios no relacionados.
- Nuevos estilos usan `src/ui/tokens.ts` + `cn()` para combinar.

## Sistema de agentes (orquestador)
Este archivo es el orquestador. Desde ahora es la fuente unica para reglas, flujo y delegacion.
Toda tarea debe invocar un sub-agente segun el dominio; el agente general solo coordina.

### Mapa de agentes
- `src/db/AGENTS.md`: datos, persistencia, queries y contratos.
- `src/auth/AGENTS.md`: login, sesion y roles.
- `src/onboarding/AGENTS.md`: flujo de onboarding y validaciones.
- `src/ui/AGENTS.md`: UI, componentes, dashboards y estilo.
- `src/pr/AGENTS.md`: flujo de ramas, commits y despliegue.

### Sub-agentes y escalado
- Cada AGENT puede definir sub-agentes (ej: `src/onboarding/admin/AGENTS.md`, `src/admin/social/AGENTS.md`).
- Si existe un sub-AGENT para el area, se delega ahi primero.
- Un sub-agente puede pedir contexto a otro sub-agente; el orquestador aprueba y enruta.
- No se mezclan dominios en una tarea. Una tarea = un AGENT principal.

### Reglas de uso
- Tareas en `src/app/api/` deben coordinarse con el AGENT del dominio (db/auth/onboarding).
- Cambios en dashboards (`src/app/dashboard/` y `src/app/dashboard/admin/`) siguen UI AGENT y validaciones del dominio correspondiente.
- Evitar solapar responsabilidades: una tarea = un AGENT principal.
- Cada sub-agente recibe contexto minimo: objetivo, archivos clave, restricciones, skill requerido.
- El orquestador consolida decisiones y reporta resultados.

## Reglas de datos
- Persistencia actual: `localStorage` con adaptador en `src/onboarding/storage.ts`.
- Capa de acceso agnostica para facilitar migracion a DB real.
- No acceder a `localStorage` fuera de la capa de datos.
- Validar lecturas con Zod antes de consumir en UI.

## Tipos y validacion
- Esquemas Zod como fuente unica de verdad.
- Exportar tipos inferidos para UI, rutas y servicios.
- Evitar duplicar tipos frontend/backend.

## UI y estilos
- Variables de color y tipografia en `src/app/globals.css`.
- Consistencia en layouts, espaciado y contraste.
- Estilo war room: negro dominante con acentos azul/dorado.
- Validacion visual en desktop y mobile usando `chrome-devtools`.
 - Validacion funcional en navegador: usar `http://localhost:3000/<ruta>` segun pagina revisada.
   - Ejemplo: `src/app/dashboard/admin/agenda/page.tsx` -> `http://localhost:3000/dashboard/admin/agenda`.

### Reglas UI base (obligatorias)
- Canvas base: `bg-background text-foreground`.
- Superficies: usar tiers consistentes.
  - Tier 1: `rounded-2xl border border-zinc-800/80 bg-black/60 p-4`.
  - Tier 2: `rounded-xl border border-zinc-800/70 bg-black/70 p-3`.
  - Tier 3 highlight: `rounded-xl border border-amber-500/40 bg-amber-500/10 p-3`.
- Labels/meta: `text-[10px] uppercase tracking-[0.3em] text-zinc-500`.
- Acciones primarias: `rounded-full border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-[11px] uppercase tracking-[0.25em] text-amber-200`.
- Acciones secundarias: `rounded-full border border-blue-500/40 bg-blue-500/10 px-4 py-2 text-[11px] uppercase tracking-[0.25em] text-blue-200`.
- Evitar hex hardcodeados: usar tokens o utilidades Tailwind coherentes.

## Onboarding (objetivo principal)
- Pasos claros, progresivos y medibles.
- Flujo actual: rol -> nivel politico -> rol politico -> partido -> datos candidato -> estrategia principal -> combinacion si MIXTO -> dashboard.
- Persistir en `localStorage` y redirigir a `src/app/dashboard/page.tsx`.

## Estructura clave
- `src/app/onboarding/`: pagina del flujo.
- `src/app/dashboard/`: dashboard cliente.
- `src/app/dashboard/admin/`: dashboard admin.
- `src/app/login/`: login basico.
- `src/app/api/`: rutas API por dominio.
- `src/onboarding/`: orquestacion y tipos.
- `src/ui/`: componentes UI y wrappers.
- `src/db/`: adaptadores y datasets.
- `src/auth/`: storage y helpers de sesion.

## Skills disponibles
- `nextjs-16`, `react-19`, `zod-4`, `tailwind-4`, `typescript`, `neon-postgres`, `vercel-deploy`, `playwright`, `zustand-5`, `maplibre`, `apify`, `gemini`.
- Usar el skill correspondiente cuando la tarea lo requiera (schemas, estado, deploy, etc.).
