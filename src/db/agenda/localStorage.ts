import { defaultAgendaBoard, normalizeBoard } from "@/src/db/agenda/normalize";
import type { TaskBoard } from "@/src/db/agenda/types";

const STORAGE_KEY = "agenda-board";

export const localAgendaStorage = {
  load: (): TaskBoard => {
    if (typeof window === "undefined") {
      return defaultAgendaBoard();
    }
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return defaultAgendaBoard();
    try {
      return normalizeBoard(JSON.parse(stored));
    } catch {
      return defaultAgendaBoard();
    }
  },
  save: (board: TaskBoard) => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(board));
  },
};
