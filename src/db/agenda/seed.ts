import tasksSeed from "@/src/db/constants/tasks.json";
import type { TaskBoardSeed } from "@/src/db/agenda/types";

export const agendaSeedBoard = (tasksSeed as { board: TaskBoardSeed }).board;
