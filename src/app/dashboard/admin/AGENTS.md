# Admin Dashboard AGENT

## Contexto actual
- Dashboard admin orientado a gestion de campanas electorales para consultores politicos.
- Roles previstos: admin, cliente, trabajador (controlados por capa de datos).
- Prioridad de modulos: Gestion de clientes, Social, Trello, GeoHub.
- El admin debe poder editar el dashboard del cliente (KPI, links sociales, mapas, cuentas).
- CTA critica: entrar al cliente.
- Navegacion esperada: sidebar + cards.

## Objetivo
- UX clara y operativa para gestionar multiples clientes y personalizar sus dashboards.
- Evitar humo: todo debe apoyarse en datos reales o mocks ubicados en `src/db/`.

## Datos disponibles
- `src/db/constants/clients.ts`: base clientes + sociales.
- `src/db/social/`: datasets social listening + selectors.
- `src/db/agenda/`: agenda local y seed inicial.
- `src/db/constants/padron.ts`: padron electoral.
- `src/db/constants/partidos2.ts`: partidos.
- Se pueden agregar mocks nuevos en `src/db/constants/` o `src/db/social/`.

## Reglas de implementacion
- Respetar estilo war room (negro dominante, acentos azul/dorado).
- Layout deliberado, no generico.
- Tipos compartidos, evitar duplicacion.
- No acceder a `localStorage` fuera de la capa de datos.
- Consumir social/agenda via selectors/adapters (`src/db/social`, `src/db/agenda`).

## Flujo admin -> cliente
- Admin selecciona cliente y entra al dashboard del cliente.
- Debe existir un header o control para volver al dashboard admin.
- El admin debe poder editar configuraciones clave (KPIs visibles, redes, mapas).
- Cambios de data deben persistirse via adapters y reflejarse en UI.

## Preguntas pendientes
- Alcance inicial de edicion (que campos exactos se podran editar en MVP).
- Modelo de permisos futuro (si habra roles internos).
- Definicion de KPIs oficiales por modulo.
- Estructura de boards Trello (por cliente vs global).
- Estrategia de sincronizacion social (frecuencia, origen, versionado).
