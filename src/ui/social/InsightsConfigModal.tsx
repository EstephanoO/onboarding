"use client";

import { labelAccent, pillBlue, surfaceInset, surfaceTier2 } from "@/src/ui/tokens";
type InsightsConfigModalProps = {
  open: boolean;
  onClose: () => void;
  onRefresh: () => void;
  isRefreshing?: boolean;
};

export function InsightsConfigModal({
  open,
  onClose,
  onRefresh,
  isRefreshing = false,
}: InsightsConfigModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 px-4">
      <div className={`w-full max-w-md ${surfaceTier2} p-4`}>
        <div className="flex items-start justify-between">
          <div>
            <p className={labelAccent}>
              Configuracion
            </p>
            <h3 className="text-base font-semibold text-foreground">Ajustes del apartado</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isRefreshing}
            className="rounded-md border border-border/80 px-2 py-1 text-[11px] text-foreground/70 transition disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cerrar
          </button>
        </div>
        <div className="mt-4 space-y-3 text-[11px] text-foreground/70">
          <div className={`${surfaceInset} px-3 py-2`}>
            Rango de fechas: 01 Ene - 15 Ene
          </div>
          <div className={`${surfaceInset} px-3 py-2`}>
            Plataforma: Todas las plataformas
          </div>
          <div className={`${surfaceInset} px-3 py-2`}>
            Cuenta: Cuenta principal
          </div>
          <div className={`${surfaceInset} px-3 py-2`}>
            Competidores: Activos
          </div>
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className={`${pillBlue} inline-flex w-full items-center justify-center gap-2 rounded-md px-3 py-2 text-[11px] transition disabled:cursor-not-allowed disabled:opacity-50`}
          >
            {isRefreshing ? (
              <span className="h-3 w-3 animate-spin rounded-full border border-accent-blue/70 border-t-transparent" />
            ) : null}
            {isRefreshing ? "Actualizando" : "Actualizar datos"}
          </button>
        </div>
      </div>
    </div>
  );
}
