"use client";

import { motion } from "motion/react";
import { CheckCircle2 } from "lucide-react";

interface CompletionScreenProps {
  onFinish: () => void;
  isLoading?: boolean;
}

export function CompletionScreen({ onFinish, isLoading }: CompletionScreenProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="w-full max-w-2xl text-center"
    >
      <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-accent-amber/20">
        <CheckCircle2 className="h-10 w-10 text-accent-amber" />
      </div>
      <h2 className="mb-3 text-3xl text-foreground sm:text-4xl">
        Configuracion completada
      </h2>
      <p className="mb-8 text-sm text-muted-foreground sm:text-base">
        Tu plan base ya esta listo. Puedes ajustar la estrategia en el tablero
        cuando lo necesites.
      </p>
      <button
        type="button"
        onClick={onFinish}
        disabled={isLoading}
        aria-busy={isLoading}
        className={`flex w-full items-center justify-center gap-2 rounded-full bg-accent-amber px-6 py-3 text-base font-semibold text-primary-foreground shadow-lg shadow-accent-amber/30 transition hover:bg-accent-amber/80 ${
          isLoading ? "cursor-wait opacity-80" : ""
        }`}
      >
        {isLoading ? "Preparando dashboard" : "Ir al dashboard"}
        {isLoading && (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground" />
        )}
      </button>
    </motion.div>
  );
}
