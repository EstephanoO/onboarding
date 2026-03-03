# API ADMIN AGENT

## Alcance
- Rutas admin en `src/app/api/admin/*`.

## Responsabilidades
- Exponer datos agregados para dashboards admin.
- Validar payloads con schemas de `src/onboarding/schema.ts`.
- Delegar acceso a datos en `src/db`.

## Reglas
- No exponer labels/UI strings; devolver valores canonicos.
- Toda transformacion de dominio vive en `src/onboarding/services/*`.
- Coordinar con `src/db/AGENTS.md` para cambios de queries.

## Validacion
- Probar manualmente con `http://localhost:3000/dashboard/admin/*`.

## Skills
- `nextjs-16`, `typescript`, `zod-4`.
