import type { TaskKind } from "@/src/db/agenda/storage";
import type { ClientRecord } from "@/src/onboarding/storage/clients";

type CreateTaskDrawerProps = {
  open: boolean;
  onClose: () => void;
  onCreate: () => void | Promise<void>;
  isCreating?: boolean;
  mode: TaskKind;
  setMode: (mode: TaskKind) => void;
  title: string;
  setTitle: (value: string) => void;
  date: string;
  setDate: (value: string) => void;
  list: string;
  clients: ClientRecord[];
  activeClientId: string | null;
  onSelectClient: (clientId: string) => void;
  operators: Array<{ id: string; name: string }>;
  selectedOperators: string[];
  setSelectedOperators: (values: string[]) => void;
};

export function CreateTaskDrawer({
  open,
  onClose,
  onCreate,
  isCreating = false,
  mode,
  setMode,
  title,
  setTitle,
  date,
  setDate,
  list,
  clients,
  activeClientId,
  onSelectClient,
  operators,
  selectedOperators,
  setSelectedOperators,
}: CreateTaskDrawerProps) {
  if (!open) return null;
  const isCreateDisabled = isCreating || !list || list === "Seleccionar lista";

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="Cerrar"
        onClick={onClose}
        disabled={isCreating}
        className="absolute inset-0 bg-background/70 disabled:cursor-not-allowed"
      />
      <aside className="absolute right-0 top-0 h-full w-full max-w-lg border-l border-border/80 bg-card/80 p-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
              Nueva {mode}
            </p>
            <h3 className="text-lg font-semibold text-foreground">Crear en board</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isCreating}
            className="rounded-full border border-border/80 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cerrar
          </button>
        </div>

        <div className="mt-5 space-y-4 text-sm">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Tipo</p>
            <div className="mt-2 grid grid-cols-3 gap-2 text-[10px] uppercase tracking-[0.2em]">
              {(["tarea", "reunion", "evento"] as const).map((nextMode) => (
                <button
                  key={nextMode}
                  type="button"
                  onClick={() => setMode(nextMode)}
                  className={`rounded-lg border px-3 py-2 transition ${
                    mode === nextMode
                      ? "border-accent-blue/40 bg-accent-blue/10 text-accent-blue"
                      : "border-border/80 text-muted-foreground"
                  }`}
                >
                  {nextMode}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Titulo</p>
            <div className="mt-2 rounded-lg border border-border/80 bg-card/70 px-3 py-2 text-muted-foreground">
              <input
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className="w-full bg-transparent text-foreground outline-none"
              />
            </div>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Fecha</p>
            <div className="mt-2 rounded-lg border border-border/80 bg-card/70 px-3 py-2 text-muted-foreground">
              <input
                type="datetime-local"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className="w-full bg-transparent text-foreground outline-none"
              />
            </div>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Cliente</p>
            <div className="mt-2 rounded-lg border border-border/80 bg-card/70 px-3 py-2 text-muted-foreground">
              <select
                value={activeClientId ?? ""}
                onChange={(event) => onSelectClient(event.target.value)}
                className="w-full bg-transparent text-foreground outline-none"
              >
                {clients.map((client) => {
                  const label = `${client.firstName ?? ""} ${client.lastName ?? ""}`.trim();
                  return (
                    <option key={client.id} value={client.id}>
                      {label || "Cliente"}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Operadores</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {operators.length ? (
                operators.map((operator) => {
                  const isSelected = selectedOperators.includes(operator.id);
                  return (
                    <button
                      key={operator.id}
                      type="button"
                      onClick={() => {
                        if (isSelected) {
                          setSelectedOperators(
                            selectedOperators.filter((id) => id !== operator.id),
                          );
                        } else {
                          setSelectedOperators([...selectedOperators, operator.id]);
                        }
                      }}
                      className={`rounded-lg border px-3 py-2 text-[10px] uppercase tracking-[0.2em] transition ${
                        isSelected
                          ? "border-accent-blue/40 bg-accent-blue/10 text-accent-blue"
                          : "border-border/80 text-muted-foreground"
                      }`}
                    >
                      {operator.name}
                    </button>
                  );
                })
              ) : (
                <div className="col-span-2 rounded-lg border border-dashed border-border/70 px-3 py-2 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                  Sin operadores
                </div>
              )}
            </div>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              Comentarios y actividad
            </p>
            <div className="mt-2 rounded-lg border border-dashed border-border/70 bg-card/70 px-3 py-2 text-xs text-muted-foreground">
              Agregar comentario...
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onCreate}
            disabled={isCreateDisabled}
            className="inline-flex items-center gap-2 rounded-full border border-accent-amber/40 bg-accent-amber/10 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-accent-amber transition disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isCreating ? (
              <span className="h-3 w-3 animate-spin rounded-full border border-accent-amber/70 border-t-transparent" />
            ) : null}
            {isCreating ? "Creando" : "Crear"}
          </button>
          <button
            type="button"
            onClick={onClose}
            disabled={isCreating}
            className="rounded-full border border-border/80 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-muted-foreground transition disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancelar
          </button>
        </div>
      </aside>
    </div>
  );
}
