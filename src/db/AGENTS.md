# DB AGENTS

## Alcance
- Capa de datos y persistencia.
- Queries Postgres y adaptadores agnosticos.
- Datasets sociales (posts, comentarios, analitica y competidores).
- Entidades de usuarios/roles y agenda con storage agnostico.
- Preparacion de esquemas Drizzle para migraciones.
- Asignaciones entre clientes y trabajadores para agenda.

## Responsabilidades
- Contratos de acceso a datos y serializacion consistente.
- Adaptadores de persistencia (localStorage ahora, DB despues).
- Integracion de datasets locales estables.
- Centralizar fuentes de social listening en `src/db/social/`.
- Mantener seeds normalizados y validaciones en schemas Zod.
- Exponer adapters sustituibles (`setAdapter`) para swap a DB real.
- Mantener ids estables (uuid/string) al migrar a tablas.
- Modelar relaciones usuarios-clientes (consultores/trabajadores) y disponibilidad.
- Exponer campos de contacto (celular) y perfil configurable por rol.

## Reglas de implementacion
- No leer/escribir localStorage fuera de la capa de datos.
- Queries en `src/db/queries/` con tipos claros.
- Operaciones criticas en transaccion cuando aplique.
- Evitar acoplar datos con UI o rutas.
- Exponer selectores para UI en `src/db/*/selectors.ts`.
- Zod valida payloads antes de persistir o hidratar.
- Drizzle schemas en `src/db/schema/` y migraciones en `src/db/migrations/`.
- Asignaciones de agenda deben usar userIds y clientId para filtrar responsables.

## Tipos y validacion
- Zod para esquemas compartidos.
- Exponer tipos inferidos para UI/servicios.

## Estructura del modulo
- `src/db/sql.ts` pool Postgres.
- `src/db/queries/` usuarios/onboarding/admin.
- `src/db/constants/` catalogos (partidos, padron).
- `src/db/social/` datasets, schemas, seeds y adapters.
- `src/db/users/` usuarios, roles y storage.
- `src/db/agenda/` agenda, seeds y storage.
- `src/db/onboarding/` records y storage (vinculo con usuarios/clients).
- `src/db/schema/` modelos Drizzle (users, clients, agenda, social, onboarding).
- `src/db/schema/users.ts` incluye asignaciones `clientWorkers`.

## Entregables
- CRUD consistente y resultados tipados.
- Cambios en contratos y riesgos de migracion.

## Skills
- `zod-4`, `typescript`, `neon-postgres` (si aplica).
