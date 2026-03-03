"use client";

import { motion } from "motion/react";
import { useMemo, useState, useCallback } from "react";
import type { StrategyAssignment } from "@/src/onboarding/types";
import { cn } from "@/src/ui/cn";
import { surfaceInsetStrong, surfaceTier2Dense, surfaceTier3 } from "@/src/ui/tokens";

interface DragDropConfig {
  campaignTypes: {
    OFICIAL: { movable: string[] };
    NO_OFICIAL: { movable: string[] };
  };
  rules: {
    allowBothCampaigns: boolean;
    requireAtLeastOne: boolean;
  };
}

interface StepDragDropProps {
  title: string;
  subtitle?: string;
  guideText?: string;
  dragDropConfig: DragDropConfig;
  onNext: (assignments: StrategyAssignment[]) => void | Promise<void>;
}

const STRATEGY_LABELS: Record<string, string> = {
  territorial: "Territorial",
  digital: "Digital",
  movilizacion: "Movilizacion",
  alianzas: "Alianzas",
  legal: "Legal",
};

export function StepDragDrop({
  title,
  subtitle,
  guideText,
  dragDropConfig,
  onNext,
}: StepDragDropProps) {
  const [left, setLeft] = useState<string[]>(
    dragDropConfig.campaignTypes.OFICIAL.movable,
  );
  const [right, setRight] = useState<string[]>(
    dragDropConfig.campaignTypes.NO_OFICIAL.movable,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const availableStrategies = useMemo(() => {
    const assigned = new Set([...left, ...right]);
    return Object.keys(STRATEGY_LABELS).filter(
      (strategy) => !assigned.has(strategy),
    );
  }, [left, right]);

  const moveToLeft = (strategy: string) => {
    setLeft((prev) => [...prev, strategy]);
    setRight((prev) => prev.filter((item) => item !== strategy));
  };

  const moveToRight = (strategy: string) => {
    setRight((prev) => [...prev, strategy]);
    setLeft((prev) => prev.filter((item) => item !== strategy));
  };

  const buildAssignments = useCallback((): StrategyAssignment[] => {
    return [
      ...left.map((strategy) => ({
        strategy: strategy as StrategyAssignment["strategy"],
        campaignType: "OFICIAL" as const,
      })),
      ...right.map((strategy) => ({
        strategy: strategy as StrategyAssignment["strategy"],
        campaignType: "NO_OFICIAL" as const,
      })),
    ];
  }, [left, right]);

  const handleSubmit = useCallback(() => {
    if (isSubmitting) return;
    const assignments = buildAssignments();
    if (dragDropConfig.rules.requireAtLeastOne && assignments.length === 0) {
      return;
    }
    setIsSubmitting(true);
    void Promise.resolve(onNext(assignments)).finally(() => {
      setIsSubmitting(false);
    });
  }, [buildAssignments, dragDropConfig.rules.requireAtLeastOne, isSubmitting, onNext]);

  const hasAssignments = left.length + right.length > 0;
  const isSubmitDisabled =
    isSubmitting || (dragDropConfig.rules.requireAtLeastOne && !hasAssignments);

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      transition={{ duration: 0.4 }}
      className="w-full max-w-5xl"
    >
      <h2 className="mb-2 text-2xl text-foreground sm:mb-3 sm:text-3xl md:text-4xl">
        {title}
      </h2>
      {subtitle && (
        <p className="mb-3 text-base text-muted-foreground sm:mb-4 sm:text-lg">
          {subtitle}
        </p>
      )}
      {guideText && (
        <div className={cn(
          surfaceTier3,
          "mb-6 bg-gradient-to-r from-accent-amber/10 to-accent-blue/10 p-3 sm:mb-8 sm:p-4",
        )}>
          <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
            {guideText}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-3">
        <div className={cn(surfaceTier2Dense, "p-4")}>
          <p className="mb-3 text-sm font-semibold text-accent-amber">
            Frente oficial
          </p>
          <div className="space-y-2">
            {left.map((strategy) => (
              <button
                key={`left-${strategy}`}
                type="button"
                onClick={() => moveToRight(strategy)}
                className={cn(
                  "w-full px-3 py-2 text-left text-sm text-foreground/80 hover:border-accent-blue/40",
                  surfaceInsetStrong,
                )}
              >
                {STRATEGY_LABELS[strategy] ?? strategy}
              </button>
            ))}
            {left.length === 0 && (
              <p className="text-xs text-muted-foreground">Sin asignaciones.</p>
            )}
          </div>
        </div>

        <div className={cn(surfaceTier2Dense, "p-4")}>
          <p className="mb-3 text-sm font-semibold text-muted-foreground">
            Disponible
          </p>
          <div className="space-y-2">
            {availableStrategies.map((strategy) => (
              <button
                key={`available-${strategy}`}
                type="button"
                onClick={() => moveToLeft(strategy)}
                className={cn(
                  "w-full px-3 py-2 text-left text-sm text-foreground/70 hover:border-accent-amber/40",
                  surfaceInsetStrong,
                )}
              >
                {STRATEGY_LABELS[strategy] ?? strategy}
              </button>
            ))}
            {availableStrategies.length === 0 && (
              <p className="text-xs text-muted-foreground">Todo asignado.</p>
            )}
          </div>
        </div>

        <div className={cn(surfaceTier2Dense, "p-4")}>
          <p className="mb-3 text-sm font-semibold text-accent-blue">
            Frente no oficial
          </p>
          <div className="space-y-2">
            {right.map((strategy) => (
              <button
                key={`right-${strategy}`}
                type="button"
                onClick={() => moveToLeft(strategy)}
                className={cn(
                  "w-full px-3 py-2 text-left text-sm text-foreground/80 hover:border-accent-amber/40",
                  surfaceInsetStrong,
                )}
              >
                {STRATEGY_LABELS[strategy] ?? strategy}
              </button>
            ))}
            {right.length === 0 && (
              <p className="text-xs text-muted-foreground">Sin asignaciones.</p>
            )}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={handleSubmit}
        disabled={isSubmitDisabled}
        aria-busy={isSubmitting}
        className={`mt-6 flex w-full items-center justify-center gap-2 rounded-full border border-accent-amber/50 bg-gradient-to-r from-accent-amber to-accent-amber/70 px-6 py-3 text-base font-semibold text-primary-foreground shadow-lg shadow-accent-amber/30 ${
          isSubmitDisabled ? "cursor-not-allowed opacity-60" : ""
        }`}
      >
        {isSubmitting ? "Guardando" : "Confirmar asignaciones"}
        {isSubmitting && (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground" />
        )}
      </button>
    </motion.div>
  );
}
