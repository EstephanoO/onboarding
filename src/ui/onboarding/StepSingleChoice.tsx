"use client";

import { LazyMotion, domAnimation, m, useReducedMotion } from "motion/react";
import { CheckCircle2 } from "lucide-react";
import { useState, useCallback } from "react";
import type { FlowOption } from "@/src/onboarding/types";
import { getIcon } from "./icon-map";

const SELECTION_DELAY_MS = 0;

interface StepSingleChoiceProps {
  title: string;
  subtitle?: string;
  options: FlowOption[];
  guideText?: string;
  onNext: (selectedId: string) => void | Promise<void>;
}

export function StepSingleChoice({
  title,
  subtitle,
  options,
  guideText,
  onNext,
}: StepSingleChoiceProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const handleSelect = useCallback(
    (id: string) => {
      if (isSubmitting) return;
      setSelected(id);
      setSubmittingId(id);
      setIsSubmitting(true);
      if (SELECTION_DELAY_MS === 0) {
        void Promise.resolve(onNext(id)).finally(() => {
          setIsSubmitting(false);
          setSubmittingId(null);
        });
        return;
      }
      setTimeout(() => {
        void Promise.resolve(onNext(id)).finally(() => {
          setIsSubmitting(false);
          setSubmittingId(null);
        });
      }, SELECTION_DELAY_MS);
    },
    [isSubmitting, onNext],
  );

  if (selected && !options.some((option) => option.value === selected)) {
    setSelected(null);
  }

  const handleOptionClick = useCallback(
    (optionValue: string) => {
      handleSelect(optionValue);
    },
    [handleSelect],
  );

  return (
    <LazyMotion features={domAnimation}>
      <m.div
        initial={shouldReduceMotion ? false : { opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: -50 }}
        transition={shouldReduceMotion ? undefined : { duration: 0.4 }}
        className="w-full max-w-4xl"
      >
        <m.h2
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={shouldReduceMotion ? undefined : { delay: 0.03 }}
          className="mb-2 text-2xl leading-tight text-foreground sm:mb-3 sm:text-3xl md:text-4xl"
        >
          {title}
        </m.h2>

        {subtitle && (
          <m.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={shouldReduceMotion ? undefined : { delay: 0.2 }}
            className="mb-3 text-base text-muted-foreground sm:mb-4 sm:text-lg"
          >
            {subtitle}
          </m.p>
        )}

        {guideText && (
          <m.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={shouldReduceMotion ? undefined : { delay: 0.25 }}
            className="mb-6 rounded-xl border border-accent-amber/20 bg-gradient-to-r from-accent-amber/10 to-accent-blue/10 p-3 sm:mb-8 sm:p-4"
          >
            <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
              {guideText}
            </p>
          </m.div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:gap-5 lg:grid-cols-3">
          {options.map((option, index) => {
            const Icon = getIcon(option.icon);
            const isSelected = selected === option.value;
            const isLoading = isSubmitting && submittingId === option.value;

            return (
              <m.button
                key={option.value}
                type="button"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={
                  shouldReduceMotion ? undefined : { delay: 0.15 + index * 0.03 }
                }
                whileHover={
                  shouldReduceMotion ? undefined : { scale: 1.02, y: -3 }
                }
                whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                onClick={() => handleOptionClick(option.value)}
                disabled={isSubmitting}
                aria-busy={isLoading}
                aria-pressed={isSelected}
                className={`group relative min-h-[140px] overflow-hidden rounded-2xl border-2 p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-amber/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:min-h-[160px] sm:p-6 touch-manipulation ${
                  isSelected
                    ? "border-accent-amber bg-gradient-to-br from-accent-amber/20 to-accent-amber/10 shadow-xl shadow-accent-amber/20"
                    : "border-border/80 bg-card/40 backdrop-blur-sm hover:border-accent-amber/50 hover:bg-card/60"
                } ${isSubmitting ? "cursor-wait" : ""}`}
              >
                {!shouldReduceMotion && (
                  <m.div
                    className="absolute inset-0 bg-gradient-to-br from-accent-amber/10 to-accent-blue/10 opacity-0 transition-opacity group-hover:opacity-100"
                    initial={false}
                  />
                )}

                <div className="relative z-10">
                  <div className="mb-3 flex items-start justify-between sm:mb-4">
                    <div
                      className={`p-2.5 sm:p-3 rounded-xl ${
                        isSelected
                          ? "bg-accent-amber shadow-lg shadow-accent-amber/30"
                          : "border border-border/80 bg-card/70 group-hover:bg-accent-amber/20"
                      } transition-all`}
                    >
                      {Icon && (
                        <Icon
                          className={`w-5 h-5 sm:w-6 sm:h-6 ${
                            isSelected ? "text-primary-foreground" : "text-accent-amber"
                          }`}
                        />
                      )}
                    </div>

                    <m.div
                      initial={false}
                      animate={
                        shouldReduceMotion
                          ? { scale: isSelected ? 1 : 0 }
                          : {
                              scale: isSelected ? 1 : 0,
                              rotate: isSelected ? 0 : 180,
                            }
                      }
                      className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-accent-amber to-accent-amber/80 sm:h-6 sm:w-6"
                    >
                      {isLoading ? (
                        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5 text-primary-foreground sm:h-4 sm:w-4" />
                      )}
                    </m.div>
                  </div>

                  <h3
                    className={`text-lg sm:text-xl mb-4 ${
                      isSelected ? "text-accent-amber" : "text-foreground"
                    } transition-colors leading-tight`}
                  >
                    {option.label}
                  </h3>
                  {option.description && (
                    <p className="text-xs text-muted-foreground sm:text-sm">
                      {option.description}
                    </p>
                  )}
                </div>

                {isSelected && (
                  <m.div
                    className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-accent-amber to-accent-amber/70"
                    initial={shouldReduceMotion ? false : { scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={shouldReduceMotion ? undefined : { duration: 0.3 }}
                  />
                )}
              </m.button>
            );
          })}
        </div>
      </m.div>
    </LazyMotion>
  );
}
