Entendido: **una sola pantalla** (`/dashboard/social`) que muestre _todo_, pero con UX moderna usando **cards navegables** (tipo “hub”) + **drill-down sin salir** (drawer/modals) + **secciones colapsables**. Te dejo el diseño completo (layout, interacción, componentes) alineado a tus carpetas.

---

# 1) Concepto UX: “Social Hub” en 1 sola pantalla

### Objetivo

- El cliente ve **estado + explicación + acciones** en 10–20 segundos
- Puede **profundizar** en contenido/conversación/competencia/alertas sin navegar a otras rutas
- Todo es **dinámico** según filtros (fechas, plataforma, cuenta, competidores)

### Patrón principal

- **Fila de “Navigation Cards”** (4–5 cards) que cambian el “panel activo” sin cambiar de página:
  - Overview
  - Content
  - Conversation
  - Competitors
  - Alerts

- Abajo: **Panel dinámico** que renderiza el módulo seleccionado
- A la derecha (o abajo en mobile): **Action Center** (resumen IA + recomendaciones + botones rápidos)

> En desktop se siente como un “workspace” moderno. En mobile se convierte en tabs + cards.

---

# 2) Layout exacto de la pantalla (desktop)

Ruta única: `src/app/dashboard/social/page.tsx`

### Estructura visual (de arriba a abajo)

## A) Header fijo (sticky)

1. Título: “Social Insights”
2. **Filtro global**:

- DateRange
- Plataforma (All / FB / IG / TikTok)
- Cuenta (si hay varias)
- Toggle “Incluir competidores”
- Botón “Actualizar” (opcional, si no es reactivo)

**UI**: `SocialFiltersBar` (sticky)

---

## B) “KPI Strip” (primera impresión)

Una fila de 6 cards compactas (scroll horizontal si no cabe):

- Momentum
- Net Sentiment
- Share of Voice (si competidores ON)
- Followers Growth
- Total Interactions
- Crisis Index

Cada card incluye:

- valor principal
- delta vs periodo anterior
- mini sparkline (7–30 puntos)

**UI**: `KpiCard` + `MiniSparkline`

---

## C) Navigation Cards (lo “moderno”)

Una fila de cards grandes tipo “pill-cards” que funcionan como navegación:

- **Overview** (default)
- **Contenido**
- **Conversación**
- **Competencia**
- **Alertas**

Cada card muestra un “preview” (micro KPI y texto):

- Contenido: “Top post ER: 8.4%”
- Conversación: “Tema #1: Seguridad (45%)”
- Competencia: “SOV: 38% (↑4)”
- Alertas: “2 picos detectados”

**Interacción**

- click cambia el panel principal sin recargar
- mantiene estado en query param: `?panel=content` etc.

**UI**: `SocialNavCards`

---

## D) Main Grid (Panel dinámico + Action Center)

Grid 12 columnas:

- Izquierda (8–9 cols): **Dynamic Panel**
- Derecha (3–4 cols): **Action Center** sticky

### Panel dinámico (según card seleccionada)

- Renderiza uno de estos bloques:
  - `OverviewPanel`
  - `ContentPanel`
  - `ConversationPanel`
  - `CompetitorsPanel`
  - `AlertsPanel`

### Action Center (siempre visible)

Contiene:

1. **Resumen IA** (3–6 bullets)
2. **Acciones recomendadas** (con botones)
3. **Atajos**:

- “Ver posts detonantes”
- “Ver preguntas frecuentes”
- “Comparar competidores”
- “Generar reporte” (futuro)

**UI**: `ActionCenter`

---

# 3) Contenido de cada panel (dentro de la misma página)

## Panel: Overview

Bloques (en orden):

1. **Time Series** (tab: Interacciones / Sentimiento / Seguidores / Menciones)
2. **Top 5 Posts del periodo** (tabla compacta)
3. **Mapa de temas** (treemap pequeño)
4. **Mini alert feed** (si hay picos)

Drill-down:

- click en un post → abre `PostDetailDrawer`

---

## Panel: Content

Bloques:

1. Barra de “subfiltros” del panel:

- ordenar: ER / Views / Shares / Comentarios / “Polémicos”
- formato: video/imagen/carrusel

2. **TopPostsTable** (principal)
3. **Heatmap día/hora**
4. **Rendimiento por formato** (bar)

Drill-down:

- `PostDetailDrawer` con:
  - preview del post
  - evolución de métricas (snapshots)
  - comentarios destacados
  - etiquetas IA (tema, sentimiento, intención)

---

## Panel: Conversation

Bloques:

1. **Temas principales** (treemap)
2. **Sentimiento por tema** (bar)
3. **Preguntas frecuentes** (FAQ list)
4. **Comentarios representativos** (chips por sentimiento + tabla)

Drill-down:

- click en tema → filtra todo el panel por ese tema (sin salir)

---

## Panel: Competitors

Bloques:

1. Cards comparativas (tu cuenta vs promedio competidores)
2. Tabla comparativa por cuenta
3. “Dónde ganamos / perdemos” (IA)

Drill-down:

- click en competidor → setea “comparar contra este” (modo foco)

---

## Panel: Alerts

Bloques:

1. Timeline de picos (cards)
2. Posts detonantes (lista)
3. Keywords detonantes (chips)
4. Respuesta sugerida (IA) + Q&A

Drill-down:

- click en pico → abre drawer con:
  - qué pasó
  - posts/temas responsables
  - ejemplos de comentarios
  - plan de respuesta

---

# 4) Interacciones clave para que se sienta “premium”

Estas 5 cosas hacen que el cliente “wow”:

1. **Drill-down sin navegar**

- drawers para Post y para Alert Peak

2. **Explicación embebida**

- cada KPI tiene tooltip “qué significa” + fórmula

3. **Comparación automática**

- siempre muestra delta vs periodo anterior (7d vs 7d)

4. **Narrativa**

- Resumen IA + “acciones” visibles siempre

5. **Estados elegantes**

- EmptyState con sugerencias (“Conecta cuenta / aumenta rango”)
- Skeleton Loading

---

# 5) Cómo lo implementas con tus carpetas

## `src/app/dashboard/social/page.tsx`

- Lee query params: `from,to,platform,accountId,includeCompetitors,panel`
- Render:
  - `SocialDashboardShell`
  - `SocialFiltersBar`
  - `KpiStrip`
  - `SocialNavCards`
  - `DynamicPanel`
  - `ActionCenter`
  - `PostDetailDrawer` (portal)
  - `AlertDetailDrawer` (portal)

## `src/social/` (funcionalidad)

- `db/queries/*` devuelve data por panel (ya filtrada)
- `kpis/*` llena `kpi_daily` y `kpi_rankings`
- `jobs/*` alimenta todo

## `src/ui/social/`

- Todos los componentes presentacionales + charts

---

# 6) Estructura recomendada de componentes UI (para 1 pantalla)

```
src/ui/social/
  SocialDashboardPage.tsx         // composición final (opcional)
  layout/
    SocialDashboardShell.tsx
    SocialFiltersBar.tsx
    SocialNavCards.tsx
    ActionCenter.tsx
  panels/
    OverviewPanel.tsx
    ContentPanel.tsx
    ConversationPanel.tsx
    CompetitorsPanel.tsx
    AlertsPanel.tsx
  drawers/
    PostDetailDrawer.tsx
    AlertPeakDrawer.tsx
  cards/
    KpiCard.tsx
    NavCard.tsx
  charts/
    TimeSeriesChart.tsx
    HeatmapDayHour.tsx
    TopicsTreemap.tsx
```

---

# 7) Datos que necesita cada bloque (para que el backend sea limpio)

- **KpiStrip**: `kpi_daily` (rango + deltas)
- **NavCards preview**: `kpi_rankings` + top tema + alert count
- **OverviewPanel**: series (kpi_daily) + top posts (kpi_rankings)
- **ContentPanel**: `top_posts` + `format_breakdown` + heatmap
- **ConversationPanel**: topics + sentiment_by_topic + faq + sample_comments
- **CompetitorsPanel**: compare table + SOV
- **AlertsPanel**: peaks + trigger posts + suggested response

Así tu dashboard nunca calcula heavy stuff al vuelo.

---

Si quieres que quede todavía más “moderno”, te propongo un extra: **modo “Focus”**.

- Al clickear una NavCard, el panel se expande con una animación y el resto se minimiza (tipo Notion/Linear).
- Se implementa con Framer Motion en `SocialNavCards` + `DynamicPanel`.

En el siguiente paso puedo:

- darte el **wireframe textual exacto** (grid + tamaños)
- y el **contrato de datos** (TypeScript interfaces DTO) que cada panel consume desde `src/social/types/dto.ts`.
