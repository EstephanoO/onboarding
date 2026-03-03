export const agendaNavCards = [
  {
    key: "calendar" as const,
    title: "Calendario",
    preview: "Planificacion diaria",
    detail: "Prioridades por ventana",
  },
  {
    key: "trello" as const,
    title: "Trello",
    preview: "Ejecucion por columnas",
    detail: "Visibilidad operativa",
  },
];

export const agendaKpis = [
  { label: "reuniones hoy", value: "6", context: "2 con prensa" },
  { label: "tareas", value: "11", context: "3 urgentes" },
  { label: "atrasadas", value: "4", context: "+1 esta semana" },
  { label: "trello semana", value: "9", context: "4 vencen" },
];

export const agendaWeek = [
  {
    day: "Lun",
    date: "12",
    items: [
      { title: "Reunion territorial", time: "09:00", type: "event" as const },
      { title: "Tarea discurso", time: "11:00", type: "task" as const },
    ],
  },
  {
    day: "Mar",
    date: "13",
    items: [
      { title: "Grabacion TikTok", time: "10:30", type: "event" as const },
      { title: "Card: influenciadores", time: "18:00", type: "trello" as const },
    ],
  },
  {
    day: "Mie",
    date: "14",
    items: [
      { title: "Analisis social", time: "09:30", type: "event" as const },
      { title: "Tarea informe", time: "15:00", type: "task" as const },
    ],
  },
  {
    day: "Jue",
    date: "15",
    items: [
      { title: "Foro local", time: "08:30", type: "event" as const },
      { title: "Card: prensa", time: "13:00", type: "trello" as const },
    ],
  },
  {
    day: "Vie",
    date: "16",
    items: [
      { title: "Debate", time: "20:00", type: "event" as const },
      { title: "Tarea Q&A", time: "16:00", type: "task" as const },
    ],
  },
  {
    day: "Sab",
    date: "17",
    items: [
      { title: "Recorrido", time: "11:00", type: "event" as const },
      { title: "Card: activaciones", time: "17:30", type: "trello" as const },
    ],
  },
  {
    day: "Dom",
    date: "18",
    items: [{ title: "Descanso", time: "Todo el dia", type: "event" as const }],
  },
];

export const agendaTrelloLists = [
  {
    id: "lista-1",
    name: "Backlog",
    cards: [
      { id: "c1", title: "Guion para debate", dueAt: "16 Ene" },
      { id: "c2", title: "Plan de prensa", dueAt: "18 Ene" },
    ],
  },
  {
    id: "lista-2",
    name: "En progreso",
    cards: [
      { id: "c3", title: "Segmentacion territorial", dueAt: "14 Ene" },
      { id: "c4", title: "Pitch a medios", dueAt: "15 Ene" },
    ],
  },
  {
    id: "lista-3",
    name: "Revision",
    cards: [{ id: "c5", title: "Piezas creativas", dueAt: "17 Ene" }],
  },
  {
    id: "lista-4",
    name: "Listo",
    cards: [{ id: "c6", title: "Ruta de visitas", dueAt: "12 Ene" }],
  },
];

export const agendaTodayItems = [
  {
    time: "09:00",
    title: "Sync consultores",
    meta: "War Room",
    variant: "event" as const,
  },
  {
    time: "12:00",
    title: "Tarea narrativa",
    meta: "Equipo Comms",
    variant: "task" as const,
  },
  {
    time: "18:00",
    title: "Card Trello vencida",
    meta: "Seguimiento",
    variant: "trello" as const,
  },
];

export const agendaCriticalItems = [
  { title: "Encuentro con lideres", meta: "Urgente" },
  { title: "Entrega de briefing", meta: "Atrasada" },
];
