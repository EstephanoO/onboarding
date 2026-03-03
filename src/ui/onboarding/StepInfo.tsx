"use client";

import { LazyMotion, domAnimation, m, useReducedMotion } from "motion/react";
import { Shield } from "lucide-react";
import { useCallback, useState } from "react";

interface StepInfoProps {
  title: string;
  onNext: () => void | Promise<void>;
}

export function StepInfo({ title, onNext }: StepInfoProps) {
  const shouldReduceMotion = useReducedMotion();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleNext = useCallback(() => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    void Promise.resolve(onNext()).finally(() => {
      setIsSubmitting(false);
    });
  }, [isSubmitting, onNext]);

  return (
    <LazyMotion features={domAnimation}>
      <m.div
        initial={shouldReduceMotion ? false : { opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: -50 }}
        transition={shouldReduceMotion ? undefined : { duration: 0.4 }}
        className="flex flex-col items-center justify-center min-h-[360px] sm:min-h-[400px] text-center px-4"
      >
        <m.div
          initial={shouldReduceMotion ? false : { scale: 0 }}
          animate={{ scale: 1 }}
          transition={
            shouldReduceMotion
              ? undefined
              : { delay: 0.2, type: "spring", stiffness: 200 }
          }
          className="mb-6 sm:mb-8"
        >
          <div className="relative">
            <m.div
              className="absolute inset-0 rounded-full bg-gradient-to-r from-accent-amber to-accent-amber/70 blur-xl opacity-50"
              animate={
                shouldReduceMotion ? { scale: 1 } : { scale: [1, 1.15, 1] }
              }
              transition={
                shouldReduceMotion
                  ? undefined
                  : { duration: 2.5, repeat: Infinity, ease: "easeInOut" as const }
              }
            />
            <div className="relative rounded-full border-2 border-accent-amber/50 bg-gradient-to-br from-accent-amber/30 to-accent-amber/20 p-6 shadow-2xl shadow-accent-amber/20 backdrop-blur-sm sm:p-8">
              <Shield className="h-12 w-12 text-accent-amber sm:h-16 sm:w-16" />
            </div>
          </div>
        </m.div>

        <m.h2
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={shouldReduceMotion ? undefined : { delay: 0.3 }}
          className="mb-3 text-3xl leading-tight text-foreground sm:mb-4 sm:text-4xl"
        >
          {title}
        </m.h2>

        <button
          type="button"
          onClick={handleNext}
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          className={`flex w-full items-center justify-center gap-2 rounded-full border border-accent-amber/50 bg-gradient-to-r from-accent-amber to-accent-amber/70 px-8 py-3 text-base font-medium text-primary-foreground transition-shadow hover:shadow-2xl hover:shadow-accent-amber/20 active:shadow-accent-amber/40 sm:w-auto sm:py-3.5 sm:text-lg touch-manipulation ${
            isSubmitting ? "cursor-wait opacity-80" : ""
          }`}
        >
          {isSubmitting ? "Preparando" : "Iniciar configuración"}
          {isSubmitting && (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground" />
          )}
        </button>
      </m.div>
    </LazyMotion>
  );
}
