export const insightsKpis = [
  {
    label: "Puntaje Momentum",
    value: "82",
    delta: "+6",
    note: "vs periodo anterior",
  },
  {
    label: "Sentimiento neto",
    value: "+18%",
    delta: "+3",
    note: "pos - neg",
  },
  {
    label: "Tasa de interaccion",
    value: "5.2%",
    delta: "+0.6",
    note: "promedio",
  },
  {
    label: "Interacciones totales",
    value: "2.14M",
    delta: "+12%",
    note: "acumulado",
  },
  {
    label: "Crecimiento seguidores",
    value: "+38k",
    delta: "+8%",
    note: "neto",
  },
  {
    label: "Cuota de voz",
    value: "41%",
    delta: "+4",
    note: "competidores activos",
  },
  {
    label: "Indice de crisis",
    value: "12",
    delta: "-5",
    note: "0-100",
  },
  {
    label: "Frecuencia de posteos",
    value: "4.8",
    delta: "+0.7",
    note: "posteos/dia",
  },
] as const;

export const insightsNavCards = [
  {
    key: "overview",
    title: "Resumen",
    detail: "Momentum +12",
    tag: "Tendencias y detonantes",
  },
  {
    key: "content",
    title: "Contenido",
    detail: "Mejor TI 9.1%",
    tag: "Formatos y ranking",
  },
  {
    key: "conversation",
    title: "Conversacion",
    detail: "Tema #1 Seguridad 45%",
    tag: "Temas y sentimiento",
  },
  {
    key: "competitors",
    title: "Competencia",
    detail: "Cuota de voz 38% (↑4)",
    tag: "Comparativo directo",
  },
  {
    key: "alerts",
    title: "Alertas",
    detail: "2 picos detectados",
    tag: "Riesgos y acciones",
  },
] as const;

export type InsightsPanelKey = (typeof insightsNavCards)[number]["key"];

export const insightsActionSummary = [
  "Sentimiento neto estable con mejora en seguridad y empleo.",
  "El pico negativo del 12/01 se concentra en comentarios, no en compartidos.",
  "TikTok sostiene el crecimiento, pero Facebook baja en TI.",
  "Competencia sube cuota de voz por pauta en dos estados clave.",
] as const;

export const insightsActionItems = [
  {
    title: "Responder rapido a pico 12/01",
    detail: "Priorizar tono empatico y propuesta concreta.",
    priority: "Alta",
  },
  {
    title: "Duplicar formato video corto",
    detail: "Contenido con mejor TI en 18-24.",
    priority: "Media",
  },
  {
    title: "Ajustar pauta en Facebook",
    detail: "Seguridad y movilidad con llamado directo.",
    priority: "Media",
  },
] as const;

export const insightsOverviewStats = [
  { label: "Interacciones/dia", value: "84.2k" },
  { label: "Mejor dia", value: "Vie 10" },
  { label: "Peor sentimiento", value: "Dom 12" },
] as const;

export const insightsTopics = [
  { label: "Seguridad", value: "45%" },
  { label: "Transporte", value: "21%" },
  { label: "Empleo", value: "17%" },
  { label: "Salud", value: "9%" },
  { label: "Educacion", value: "8%" },
] as const;

export const insightsTopPosts = [
  {
    title: "Recorrido nocturno en zona norte",
    meta: "Video · TikTok · 10/01",
    metric: "TI 9.1%",
  },
  {
    title: "Propuesta de seguridad vecinal",
    meta: "Carrusel · Instagram · 08/01",
    metric: "2.1M vistas",
  },
  {
    title: "Entrevista en radio local",
    meta: "Video · Facebook · 07/01",
    metric: "46k interacciones",
  },
  {
    title: "Plan de movilidad urbana",
    meta: "Imagen · Instagram · 06/01",
    metric: "TI 7.6%",
  },
  {
    title: "Mensaje directo a juventudes",
    meta: "Video · TikTok · 05/01",
    metric: "38k compartidos",
  },
] as const;

export const insightsContentKpis = [
  { label: "Interacciones/promedio", value: "14.2k" },
  { label: "Tasa de compartidos", value: "3.1%" },
  { label: "Tasa de comentarios", value: "1.4%" },
  { label: "Tasa de guardados", value: "0.9%" },
  { label: "Tasa de vistas", value: "19%" },
  { label: "Mejor formato", value: "Video corto" },
] as const;

export const insightsContentRows = [
  {
    title: "Recorrido nocturno en zona norte",
    format: "Video",
    date: "10/01",
    metric: "TI 9.1%",
    sentiment: "+0.42",
    topic: "Seguridad",
  },
  {
    title: "Propuesta de seguridad vecinal",
    format: "Carrusel",
    date: "08/01",
    metric: "2.1M vistas",
    sentiment: "+0.31",
    topic: "Seguridad",
  },
  {
    title: "Plan de movilidad urbana",
    format: "Imagen",
    date: "06/01",
    metric: "TI 7.6%",
    sentiment: "+0.22",
    topic: "Movilidad",
  },
  {
    title: "Mensaje directo a juventudes",
    format: "Video",
    date: "05/01",
    metric: "38k compartidos",
    sentiment: "+0.18",
    topic: "Juventud",
  },
] as const;

export const insightsConversationKpis = [
  { label: "Volumen conversacion", value: "412k" },
  { label: "Ratio apoyo", value: "58%" },
  { label: "Ratio ataque", value: "18%" },
  { label: "Ratio preguntas", value: "12%" },
  { label: "Toxicidad", value: "6%" },
  { label: "Polarizacion", value: "0.48" },
] as const;

export const insightsSentimentByTopic = [
  { label: "Seguridad", value: "+22" },
  { label: "Movilidad", value: "+14" },
  { label: "Empleo", value: "+11" },
  { label: "Salud", value: "+7" },
  { label: "Educacion", value: "+5" },
  { label: "Vivienda", value: "-3" },
  { label: "Impuestos", value: "-8" },
  { label: "Transporte", value: "-12" },
] as const;

export const insightsFaqItems = [
  { q: "Como se financia el plan de seguridad?", count: "4.2k" },
  { q: "Que cambios hay en movilidad urbana?", count: "3.6k" },
  { q: "Se mantendra el subsidio juvenil?", count: "2.8k" },
] as const;

export const insightsCommentSamples = [
  "Muy bien lo de seguridad barrial, faltan mas recorridos.",
  "Necesitamos mas claridad sobre transporte publico.",
  "Las propuestas de empleo suenan bien, esperamos fechas.",
] as const;

export const insightsCompetitors = [
  {
    name: "Tu cuenta",
    followers: "1.2M",
    growth: "+38k",
    interactions: "2.14M",
    er: "5.2%",
    sentiment: "+18%",
    topic: "Seguridad",
  },
  {
    name: "Rival Norte",
    followers: "1.1M",
    growth: "+29k",
    interactions: "1.9M",
    er: "4.6%",
    sentiment: "+11%",
    topic: "Movilidad",
  },
  {
    name: "Rival Centro",
    followers: "980k",
    growth: "+21k",
    interactions: "1.4M",
    er: "3.9%",
    sentiment: "+6%",
    topic: "Empleo",
  },
] as const;

export const insightsCompetitorInsights = [
  "Ganamos en interaccion por video corto y presencia en TikTok.",
  "Perdemos cuota de voz en transporte por pauta concentrada del rival Norte.",
  "Nuestra narrativa de seguridad sostiene sentimiento positivo.",
] as const;

export const insightsAlertTimeline = [
  {
    date: "12/01 · Transporte",
    detail: "Incremento de negatividad por rumor de tarifa.",
    severity: "72",
  },
  {
    date: "09/01 · Seguridad",
    detail: "Pico de menciones tras debate televisado.",
    severity: "64",
  },
] as const;

export const insightsTriggerPosts = [
  "Post viral sobre tarifa con 18% de negatividad.",
  "Fragmento de debate con 9k comentarios polarizados.",
  "Hilo comparativo que amplifica rumores.",
] as const;

export const insightsKeywordChips = [
  "tarifa",
  "debate",
  "transporte",
  "aumento",
  "rumor",
  "seguridad",
] as const;

export const insightsAlertRecommendations = [
  "Postura empatica con foco en datos.",
  "Mensaje 1: explicar plan y tiempos.",
  "Mensaje 2: abrir preguntas y respuestas en historias.",
  "P1: Habra aumento? R1: No en este trimestre.",
  "P2: Como se define? R2: Mesa tecnica abierta.",
] as const;
