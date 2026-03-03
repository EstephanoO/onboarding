export type WorkerAgendaItem = {
  id: string;
  title: string;
  clientName: string;
  listName: string;
  status: "draft" | "planned" | "in_progress" | "blocked" | "done" | "overdue";
  impact: "crisis" | "estrategico" | "operativo" | "bajo";
  priority: "p0" | "p1" | "p2" | "p3";
  kind: "tarea" | "reunion" | "evento";
  dueAt?: string | null;
  startAt?: string | null;
};
