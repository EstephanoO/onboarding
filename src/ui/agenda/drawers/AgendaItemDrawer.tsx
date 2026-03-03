import { cn } from "@/src/ui/cn";
import {
  labelMuted,
  labelMutedTight,
  pillAmberSoft,
  pillBlueSoft,
  surfaceTier2Dense,
} from "@/src/ui/tokens";

type AgendaItemDrawerProps = {
  open?: boolean;
};

export function AgendaItemDrawer({ open = true }: AgendaItemDrawerProps) {
  return (
    <div
      className={`fixed inset-0 z-40 ${
        open ? "pointer-events-auto" : "pointer-events-none"
      }`}
      aria-hidden={!open}
    >
      <div
        className={`absolute inset-0 bg-background/70 transition ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />
      <aside
        className={`absolute right-0 top-0 h-full w-full max-w-md border-l border-border/80 bg-card/80 p-5 shadow-2xl transition ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className={labelMuted}>
              Crear item
            </p>
            <h3 className="text-base font-semibold text-foreground">Tarea o reunion</h3>
          </div>
          <button
            type="button"
            className="rounded-full border border-border/80 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
          >
            Cerrar
          </button>
        </div>

        <div className={cn(surfaceTier2Dense, "mt-4 p-2")}>
          <div className="grid grid-cols-2 gap-2 text-[10px] uppercase tracking-[0.2em]">
            <button
              type="button"
              className={cn(pillBlueSoft, "rounded-lg px-3 py-2 text-[10px] uppercase tracking-[0.2em]")}
            >
              Tarea
            </button>
            <button
              type="button"
              className="rounded-lg border border-border/80 px-3 py-2 text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
            >
              Reunion
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-3 text-sm">
          <div>
            <p className={labelMutedTight}>
              Titulo
            </p>
            <div className="mt-2 rounded-lg border border-border/80 bg-card/70 px-3 py-2 text-muted-foreground">
              Redactar anuncio de seguridad
            </div>
          </div>
          <div>
            <p className={labelMutedTight}>
              Fecha y hora
            </p>
            <div className="mt-2 rounded-lg border border-border/80 bg-card/70 px-3 py-2 text-muted-foreground">
              22 Ene 2026, 10:00 - 11:00
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className={labelMutedTight}>
                Prioridad
              </p>
              <div className="mt-2 rounded-lg border border-border/80 bg-card/70 px-3 py-2 text-muted-foreground">
                Alta
              </div>
            </div>
            <div>
              <p className={labelMutedTight}>
                Estado
              </p>
              <div className="mt-2 rounded-lg border border-border/80 bg-card/70 px-3 py-2 text-muted-foreground">
                En curso
              </div>
            </div>
          </div>
          <div>
            <p className={labelMutedTight}>
              Ubicacion
            </p>
            <div className="mt-2 rounded-lg border border-border/80 bg-card/70 px-3 py-2 text-muted-foreground">
              Casa de campana
            </div>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-border/80 bg-card/60 px-3 py-2">
            <div>
              <p className={labelMutedTight}>
                Vincular a Trello
              </p>
              <p className="text-sm text-muted-foreground">Relacionar con card</p>
            </div>
            <div className="h-5 w-9 rounded-full bg-muted" />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            className={cn(
              pillAmberSoft,
              "px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.25em]",
            )}
          >
            Guardar
          </button>
          <button
            type="button"
            className="rounded-full border border-border/80 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.25em] text-muted-foreground"
          >
            Cancelar
          </button>
        </div>
      </aside>
    </div>
  );
}
