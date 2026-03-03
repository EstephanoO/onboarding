import { localAgendaStorage } from "@/src/db/agenda/localStorage";
export type { TaskBoard, TaskKind } from "@/src/db/agenda/types";

export const agendaStorage = localAgendaStorage;
