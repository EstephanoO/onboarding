# ONBOARDING AGENTS

## Alcance
- Flujo inicial, pasos y validaciones.
- Persistencia del progreso y post-onboarding.
- Asociacion de onboarding a usuarios/clients via capa DB.

## Responsabilidades
- Pasos claros, progresivos y medibles.
- Integrar datos con capa DB.
- Coordinar UI con estilo war room.
- Mantener mapeo consistente a CampaignPlan y UserRecord.
- Garantizar que el onboarding pueda reanudarse y actualizarse.

## Reglas de implementacion
- Onboarding es prioridad funcional.
- Validar payloads con Zod.
- Guardar estado del flujo en capa de datos.
- Redirigir a dashboard al completar.
- Al completar, persistir plan en `src/db/onboarding` y vincular userId.
- UI del flujo se coordina con `src/ui/onboarding/AGENTS.md`.

## Flujo actual
- rol -> nivel politico -> rol politico -> partido -> datos candidato -> estrategia principal -> combinacion si MIXTO -> dashboard.

## Estructura del modulo
- `src/onboarding/schema.ts` schemas Zod (source of truth).
- `src/onboarding/types.ts` tipos inferidos.
- `src/onboarding/config/steps.ts` definicion del flujo.
- `src/onboarding/services/` transformaciones y servicios de dominio.
- `src/onboarding/storage.ts` adaptador a `src/db/onboarding/storage`.
- `src/onboarding/hooks/` hooks de orquestacion y lectura.
- `src/onboarding/admin/` data provider y hooks admin.
- `src/db/onboarding/` records, schema y storage base.

## Entregables
- Cambios en pasos, validaciones y progreso.
- Riesgos para conversion o claridad del flujo.

## Skills
- `react-19`, `nextjs-16`, `zod-4`.
