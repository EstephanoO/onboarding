/* =========================================================
 * AGENDA / WAR ROOM – TYPES
 * Listo para UI (Calendar · Board · List · Resources)
 * Compatible con tu modelo actual
 * ========================================================= */

/* -----------------------------
 * Core IDs
 * ---------------------------- */
export type ID = string;

/* -----------------------------
 * Task / Activity kinds
 * ---------------------------- */
export type TaskKind = "tarea" | "reunion" | "evento";

/* -----------------------------
 * Impact / Priority / Status
 * ---------------------------- */
export type ImpactLevel = "crisis" | "estrategico" | "operativo" | "bajo";

export type PriorityLevel = "p0" | "p1" | "p2" | "p3";

export type TaskStatus =
  | "draft"
  | "planned"
  | "in_progress"
  | "blocked"
  | "done"
  | "overdue";

/* -----------------------------
 * Roles & People
 * ---------------------------- */
export type RoleKey =
  | "designer"
  | "consultant"
  | "community"
  | "press"
  | "data"
  | "legal"
  | "field"
  | "ads";

export type Worker = {
  id: ID;
  name: string;
  role: RoleKey;
  avatarUrl?: string;
};

/* -----------------------------
 * Candidates / Campaign
 * ---------------------------- */
export type Candidate = {
  id: ID;
  name: string;
  party?: string;
  color?: string; // UI chip / timeline color
  avatarUrl?: string;
};

/* -----------------------------
 * Task Assignments
 * ---------------------------- */

/**
 * Assignment by PERSON
 * Ej: Juan Pérez (designer) asignado a esta tarea
 */
export type PersonAssignment = {
  kind: "person";
  personId: ID;
  allocationHours?: number; // para vista recursos (fase 2)
};

/**
 * Assignment by ROLE
 * Ej: designer x3, consultant x1
 */
export type RoleAssignment = {
  kind: "role";
  role: RoleKey;
  quantity: number;
  allocationHours?: number;
};

export type TaskAssignment = PersonAssignment | RoleAssignment;

/* -----------------------------
 * Checklist / Links
 * ---------------------------- */
export type TaskChecklistItem = {
  id: ID;
  title: string;
  done: boolean;
};

export type TaskLink = {
  label: string;
  url: string;
};

/* -----------------------------
 * Task Card (core entity)
 * ---------------------------- */
export type TaskCard = {
  id: ID;

  /* Basic info */
  title: string;
  kind: TaskKind;

  /* Campaign context */
  candidateId?: ID | null;

  /* Time model (UI rule)
   * 1) startAt + endAt → calendar block
   * 2) dueAt → deadline
   * 3) date → all-day
   */
  date: string | null;
  startAt?: string | null;
  endAt?: string | null;
  dueAt?: string | null;

  /* Strategic info */
  objective?: string | null;
  location?: string | null;
  channel?: string | null;

  impact?: ImpactLevel;
  priority?: PriorityLevel;
  status?: TaskStatus;

  /* Ownership */
  ownerId?: ID | null;

  /* Labels / tags */
  labels: string[];
  tags?: string[];

  /* Execution */
  checklist?: TaskChecklistItem[];
  links?: TaskLink[];

  /* Workers (legacy / compat) */
  workers: string[]; // nombres planos (legacy)
  workerIds?: ID[]; // ids planos (legacy)

  /* NEW – structured assignments */
  assignments?: TaskAssignment[];
};

/* -----------------------------
 * Board / Lists (Kanban)
 * ---------------------------- */
export type TaskList = {
  id?: ID;
  name: string;
  position?: number;
  cards: TaskCard[];
};

export type TaskBoard = {
  id?: ID;
  name: string;
  type: string; // "kanban" | "agenda" | etc
  lists: TaskList[];
};

/* -----------------------------
 * Seed types (mock / factory)
 * ---------------------------- */
export type TaskCardSeed = {
  title: string;
  kind?: TaskKind;

  date: string | null;
  startAt?: string | null;
  endAt?: string | null;
  dueAt?: string | null;

  candidateId?: ID | null;

  objective?: string | null;
  impact?: ImpactLevel;
  priority?: PriorityLevel;
  status?: TaskStatus;

  labels?: string[];
  tags?: string[];

  checklist?: string[];
  links?: string[];

  workers?: string[];
  workerIds?: ID[];
  assignments?: TaskAssignment[];
};

export type TaskBoardSeed = {
  name: string;
  type: string;
  lists: {
    name: string;
    cards: TaskCardSeed[];
  }[];
};

/* -----------------------------
 * UI – Derived / Computed types
 * (NO backend, solo frontend)
 * ---------------------------- */

/**
 * TaskCard enriquecida para UI
 * (calendar, board, panel derecho)
 */
export type TaskCardComputed = {
  task: TaskCard;

  candidate?: Candidate;
  owner?: Worker;

  roleSummary: Array<{
    role: RoleKey;
    quantity: number;
  }>;

  isOverdue: boolean;
};

/* -----------------------------
 * Filters & UI State
 * ---------------------------- */
export type AgendaFilters = {
  text?: string;
  candidateIds?: ID[];
  kinds?: TaskKind[];
  impacts?: ImpactLevel[];
  statuses?: TaskStatus[];
  ownerIds?: ID[];
  roleKeys?: RoleKey[];

  range?: {
    from: string; // ISO
    to: string; // ISO
  };
};

export type AgendaViewMode =
  | "calendar"
  | "board"
  | "list"
  | "timeline"
  | "resources";

export type AgendaUIState = {
  viewMode: AgendaViewMode;
  filters: AgendaFilters;

  selectedTaskId?: ID;
  isDrawerOpen: boolean;
  isCreateModalOpen: boolean;

  calendarCursorDate: string;
  calendarGranularity: "day" | "week" | "month";
};
