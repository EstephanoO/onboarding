export const mapAgendaKindToUi = (value: string | null) => {
  if (value === "event") return "reunion";
  if (value === "brief") return "evento";
  if (value === "asset") return "evento";
  return "tarea";
};

export const mapAgendaKindFromUi = (value: string | null) => {
  if (value === "reunion") return "event";
  if (value === "evento") return "event";
  return "task";
};
