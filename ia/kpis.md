Perfecto: aquí va el **orden exacto del UI** en **una sola pantalla** con **Navigation Cards** + **panel dinámico**, y **qué KPIs van en cada sección**, incluyendo **componentes** (nombres) y **DTOs TypeScript** para que lo implementes directo con tu estructura.

---

## 1) Pantalla única: `/dashboard/social` (orden UI final)

### 1) Header sticky

**Componente:** `src/ui/social/layout/SocialFiltersBar.tsx`
**Incluye (en este orden):**

- DateRange (`from`, `to`)
- Platform: `All | Facebook | Instagram | TikTok`
- Account selector (si aplica)
- Toggle: `Incluir competidores`
- Botón: `Actualizar` (opcional si no haces auto-refetch)

**KPIs aquí:** ninguno (solo control global)

---

### 2) KPI Strip (lo primero que ve el cliente)

**Componente:** `src/ui/social/blocks/KpiStrip.tsx` (usa `KpiCard`)
**KPIs (8 cards, orden exacto):**

1. **Momentum Score** (0–100)
2. **Net Sentiment** (% pos − % neg)
3. **Engagement Rate** (avg)
4. **Total Interactions**
5. **Followers Growth** (neto)
6. **Share of Voice** (si competidores ON)
7. **Crisis Index** (0–100)
8. **Posting Frequency** (posts/día)

**Cómo se ven:**

- Valor grande + delta vs periodo anterior + sparkline
- Tooltip con definición y fórmula
- Click abre `KpiDetailDrawer` (opcional MVP)

---

### 3) Navigation Cards (UX moderna)

**Componente:** `src/ui/social/layout/SocialNavCards.tsx`
5 cards que cambian el panel sin cambiar ruta:

1. **Overview**
   - Preview KPI: “Momentum +12”

2. **Contenido**
   - Preview: “Top ER: 9.1%”

3. **Conversación**
   - Preview: “Tema #1 Seguridad 45%”

4. **Competencia**
   - Preview: “SOV 38% (↑4)”

5. **Alertas**
   - Preview: “2 picos detectados”

> Estado en query param: `?panel=overview|content|conversation|competitors|alerts`

---

### 4) Main Grid (Panel dinámico + Action Center)

**Componente contenedor:** `src/ui/social/layout/SocialDashboardShell.tsx`

#### Izquierda: Panel dinámico (cambia según NavCard)

**Componente:** `src/ui/social/panels/DynamicPanel.tsx`

#### Derecha: Action Center (siempre visible)

**Componente:** `src/ui/social/layout/ActionCenter.tsx`
Incluye:

- **Resumen IA del periodo** (3–6 bullets)
- **Acciones recomendadas** (3–5 items)
- **Atajos**: ver detonantes / ver preguntas / comparar / exportar

---

# 2) Qué muestra cada panel (KPIs + bloques + orden)

## Panel: Overview

**Componente:** `src/ui/social/panels/OverviewPanel.tsx`

**Bloque A — Tendencias**

- **TimeSeriesChart** con tabs:
  - Interacciones (día)
  - Net Sentiment (día)
  - Seguidores (día)
  - Conversación (comentarios/menciones si tienes)

**KPIs derivados aquí (no cards grandes, sino “inline stats”):**

- Avg interactions/day
- Best day (interactions peak)
- Worst sentiment day

**Bloque B — Top Drivers**

- **TopPostsTable (compact)**: top 5 posts del periodo (por ER o por impacto)
- **TopicsTreemap (compact)**: Top 10 temas

**Drill-down**

- click post → `PostDetailDrawer`

---

## Panel: Contenido

**Componente:** `src/ui/social/panels/ContentPanel.tsx`

**Subheader (mini filtros del panel)**

- Sort: `ER | Views | Shares | Comments | Polémicos`
- Format: `All | Video | Image | Carousel`

**Bloque A — Rankings**

- `TopPostsTable` (grande)
  - columnas: preview, fecha, formato, likes, comments, shares, views, ER, sentiment, topic

**Bloque B — Distribución**

- `BarChart`: rendimiento por formato (avg ER y total interactions)
- `HeatmapDayHour`: mejor día/hora

**KPIs específicos del panel (mini cards o chips arriba del table):**

- **Avg Interactions/Post**
- **Share Rate**
- **Comment Rate**
- **Save Rate (IG si aplica)**
- **View Rate (TikTok/IG Reels)**

---

## Panel: Conversación

**Componente:** `src/ui/social/panels/ConversationPanel.tsx`

**Bloque A — Temas y sentimiento**

- `TopicsTreemap` (full)
- `BarChart`: Net Sentiment por tema (top 8)

**Bloque B — Comunidad**

- `QuestionsFaqBlock` (Top preguntas)
- `CommentsShowcaseBlock` (representativos: 3 pos / 3 neg / 3 preguntas)

**KPIs clave del panel (mini cards):**

- Conversation Volume
- Support Ratio (apoyo vs crítica)
- Attack Ratio
- Question Rate
- Toxicity Rate
- Polarization Index

**Interacción**

- click en tema → filtra todo el panel por tema

---

## Panel: Competencia

**Componente:** `src/ui/social/panels/CompetitorsPanel.tsx`

**Bloque A — Comparación rápida**

- Cards comparativas (tú vs promedio competidores):
  - SOV
  - Engagement Advantage
  - Sentiment Advantage
  - Growth Advantage

**Bloque B — Tabla**

- Tabla por cuenta:
  - followers, growth, interactions, ER, net sentiment, top theme

**Bloque C — IA**

- “Dónde ganamos / dónde perdemos” (bullets)

---

## Panel: Alertas

**Componente:** `src/ui/social/panels/AlertsPanel.tsx`

**Bloque A — Timeline**

- `AlertsTimelineBlock` (cards por pico)
  - severidad, tema, hora, variación de negatividad

**Bloque B — Detonantes**

- `TriggerPostsBlock` (top posts detonantes)
- `KeywordChips` (keywords detonantes)

**Bloque C — Respuesta sugerida**

- `ActionRecommendations`:
  - postura recomendada
  - 3 bullets de mensaje
  - Q&A (3 preguntas/3 respuestas)
  - Botón “Copiar”

**KPIs del panel:**

- Peak Alerts Count
- Peak Severity Score (max)
- Negativity Spike (max)
- Trigger Post Count

---

# 3) Lista completa de KPIs (agrupada por sección)

## KPI Strip (arriba, siempre)

- Momentum Score
- Net Sentiment
- Engagement Rate
- Total Interactions
- Followers Growth
- Share of Voice (si competidores ON)
- Crisis Index
- Posting Frequency

## Content (dentro del panel)

- Avg Interactions/Post
- View Rate (TikTok/Reels)
- Share Rate
- Comment Rate
- Save Rate (IG)
- Best Posting Time/Day
- Best Format

## Conversation (dentro del panel)

- Conversation Volume
- Support Ratio
- Attack Ratio
- Question Rate
- Response Opportunity Index
- Toxicity Rate
- Polarization Index
- Net Sentiment by Topic
- Topic Dominance (top 3)

## Competitors

- Comparative SOV (vs top rival)
- Engagement Advantage
- Sentiment Advantage
- Growth Advantage
- Topic Ownership

## Alerts

- Peak Alerts Count
- Peak Severity Score
- Negativity Spike
- Trigger Post Count
- Rumor Flags (opcional)

---

# 4) DTOs TypeScript (contrato para UI ↔ API)

📍 Ubicación sugerida: `src/social/types/dto.ts`

```ts
export type Platform = "all" | "facebook" | "instagram" | "tiktok";
export type PanelKey =
  | "overview"
  | "content"
  | "conversation"
  | "competitors"
  | "alerts";

export type DateRange = { from: string; to: string };

export type FiltersDTO = {
  campaignId: string;
  range: DateRange;
  platform: Platform;
  accountId?: string;
  includeCompetitors?: boolean;
  topic?: string;
};

export type KpiCardDTO = {
  key:
    | "momentum"
    | "net_sentiment"
    | "engagement_rate"
    | "total_interactions"
    | "followers_growth"
    | "share_of_voice"
    | "crisis_index"
    | "posting_frequency";
  title: string;
  value: number;
  unit?: "%" | "count" | "score" | "per_day";
  deltaValue?: number; // vs periodo anterior
  deltaUnit?: "%" | "count" | "score";
  trend?: number[]; // sparkline
  status?: "good" | "neutral" | "bad" | "alert";
  tooltip?: string;
};

export type SummaryDTO = {
  kpis: KpiCardDTO[];
  navPreviews: {
    overview: { label: string; value: string };
    content: { label: string; value: string };
    conversation: { label: string; value: string };
    competitors?: { label: string; value: string };
    alerts: { label: string; value: string };
  };
  actionCenter: {
    summaryBullets: string[];
    recommendations: {
      title: string;
      detail?: string;
      priority: "high" | "med" | "low";
    }[];
  };
};

export type PostRowDTO = {
  postId: string;
  platform: Exclude<Platform, "all">;
  publishedAt: string;
  postType: "video" | "image" | "carousel" | "text";
  previewUrl?: string;
  caption?: string;
  permalinkUrl?: string;
  metrics: {
    likes?: number;
    comments?: number;
    shares?: number;
    saves?: number;
    views?: number;
    engagementRate?: number;
  };
  ai?: {
    sentiment?: "pos" | "neu" | "neg";
    sentimentScore?: number;
    topic?: string;
  };
};

export type TimeSeriesPointDTO = { date: string; value: number };

export type TopicStatDTO = {
  topic: string;
  share: number; // %
  netSentiment?: number; // pos-neg
};

export type ConversationDTO = {
  topics: TopicStatDTO[];
  sentimentByTopic: { topic: string; netSentiment: number }[];
  faq: { question: string; count: number; example?: string }[];
  samples: {
    positives: { text: string; postId?: string }[];
    negatives: { text: string; postId?: string }[];
    questions: { text: string; postId?: string }[];
  };
  miniKpis: {
    conversationVolume: number;
    supportRatio: number;
    attackRatio: number;
    questionRate: number;
    toxicityRate: number;
    polarizationIndex: number;
  };
};

export type CompetitorRowDTO = {
  accountId: string;
  name: string;
  platform: Exclude<Platform, "all">;
  isCompetitor: boolean;
  followers?: number;
  growth?: number;
  interactions?: number;
  engagementRate?: number;
  netSentiment?: number;
  topTopic?: string;
  sov?: number;
};

export type CompetitorsDTO = {
  headline: {
    sov?: { you: number; rival: number };
    engagementAdvantage?: number;
    sentimentAdvantage?: number;
    growthAdvantage?: number;
  };
  table: CompetitorRowDTO[];
  insights: string[]; // bullets IA
};

export type AlertPeakDTO = {
  peakId: string;
  startedAt: string;
  severity: number; // 0-100
  topic?: string;
  negativitySpike?: number; // %
  volumeSpike?: number; // %
  triggerPosts?: { postId: string; score: number; previewUrl?: string }[];
  keywords?: string[];
  suggestedResponse?: {
    stance: "neutral" | "empathetic" | "assertive";
    bullets: string[];
    qa: { q: string; a: string }[];
    confidence: "low" | "med" | "high";
  };
};

export type AlertsDTO = {
  peaks: AlertPeakDTO[];
  miniKpis: {
    peaksCount: number;
    maxSeverity: number;
    maxNegativitySpike?: number;
  };
};
```

---

# 5) Componentes finales (para que tu equipo implemente sin dudas)

📍 `src/ui/social/` (mínimos imprescindibles)

**Layout**

- `SocialDashboardShell`
- `SocialFiltersBar`
- `SocialNavCards`
- `ActionCenter`

**Blocks**

- `KpiStrip` (8 KPIs)
- `TopPostsTable`
- `TopicsTreemap`
- `HeatmapDayHour`
- `AlertsTimelineBlock`
- `TriggerPostsBlock`
- `QuestionsFaqBlock`
- `ActionRecommendations`

**Panels**

- `OverviewPanel`
- `ContentPanel`
- `ConversationPanel`
- `CompetitorsPanel`
- `AlertsPanel`

**Drawers**

- `PostDetailDrawer`
- `AlertPeakDrawer`

---

Si quieres el siguiente paso (muy útil): te escribo **la maqueta en texto** tipo grid (12 columnas) con tamaños exactos y qué componentes van en cada columna, para que lo copies tal cual a Tailwind/React.
