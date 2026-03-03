"use client";

import { LazyMotion, domAnimation, m, useReducedMotion } from "motion/react";
import { Check, ChevronRight } from "lucide-react";
import { useState, useCallback } from "react";
import type { FlowOption } from "@/src/onboarding/types";
import { getIcon } from "./icon-map";

const DEFAULT_MAX_SELECTIONS = 999;
const DEFAULT_MIN_SELECTIONS = 1;

interface StepMultipleChoiceProps {
  title: string;
  subtitle?: string;
  options: FlowOption[];
  guideText?: string;
  maxSelections?: number;
  minSelections?: number;
  onNext: (selectedIds: string[]) => void | Promise<void>;
}

export function StepMultipleChoice({
  title,
  subtitle,
  options,
  guideText,
  maxSelections = DEFAULT_MAX_SELECTIONS,
  minSelections = DEFAULT_MIN_SELECTIONS,
  onNext,
}: StepMultipleChoiceProps) {
  const [selected, setSelected] = useState<string[]>([]);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const handleToggle = useCallback(
    (id: string) => {
      setSelected((prev) => {
        if (prev.includes(id)) {
          return prev.filter((item) => item !== id);
        }
        if (prev.length >= maxSelections) {
          return prev;
        }
        return [...prev, id];
      });
    },
    [maxSelections],
  );

  const handleNext = useCallback(() => {
    if (selected.length < minSelections || isSubmitting) return;
    setIsSubmitting(true);
    void Promise.resolve(onNext(selected)).finally(() => {
      setIsSubmitting(false);
    });
  }, [selected, minSelections, onNext, isSubmitting]);

  const handleOptionClick = useCallback(
    (optionValue: string) => {
      handleToggle(optionValue);
    },
    [handleToggle],
  );

  const handleMouseEnter = useCallback((optionValue: string) => {
    setHoveredId(optionValue);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setHoveredId(null);
  }, []);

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
            transition={shouldReduceMotion ? undefined : { delay: 0.08 }}
            className="mb-2 text-base text-muted-foreground sm:text-lg"
          >
            {subtitle}
          </m.p>
        )}

        <m.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={shouldReduceMotion ? undefined : { delay: 0.12 }}
          className="mb-3 flex flex-wrap items-center gap-2 sm:mb-4 sm:gap-3"
        >
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground sm:text-sm">
              {selected.length} seleccionado{selected.length !== 1 ? "s" : ""}
            </span>
            {maxSelections < DEFAULT_MAX_SELECTIONS && (
              <span className="rounded-full border border-accent-amber/20 bg-accent-amber/10 px-2 py-1 text-xs text-accent-amber">
                max. {maxSelections}
              </span>
            )}
            {minSelections > 1 && (
              <span className="rounded-full border border-accent-blue/20 bg-accent-blue/10 px-2 py-1 text-xs text-accent-blue">
                min. {minSelections}
              </span>
            )}
          </div>
        </m.div>

        {guideText && (
          <m.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={shouldReduceMotion ? undefined : { delay: 0.3 }}
            className="mb-6 rounded-xl border border-accent-amber/20 bg-gradient-to-r from-accent-amber/10 to-accent-blue/10 p-3 sm:mb-8 sm:p-4"
          >
            <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
              {guideText}
            </p>
          </m.div>
        )}

        <div className="mb-6 grid grid-cols-1 gap-3 sm:mb-8 sm:grid-cols-2 sm:gap-5">
          {options.map((option, index) => {
            const Icon = getIcon(option.icon);
            const isSelected = selected.includes(option.value);
            const isDisabled =
              (!isSelected && selected.length >= maxSelections) || isSubmitting;
            const isHovered = hoveredId === option.value;

            return (
              <m.button
                key={option.value}
                type="button"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={
                  shouldReduceMotion ? undefined : { delay: 0.1 + index * 0.02 }
                }
                whileHover={
                  shouldReduceMotion
                    ? undefined
                    : {
                        scale: isDisabled ? 1 : 1.02,
                        y: isDisabled ? 0 : -2,
                      }
                }
                whileTap={
                  shouldReduceMotion
                    ? undefined
                    : { scale: isDisabled ? 1 : 0.98 }
                }
                onClick={() => handleOptionClick(option.value)}
                onMouseEnter={() => handleMouseEnter(option.value)}
                onMouseLeave={handleMouseLeave}
                disabled={isDisabled}
                aria-pressed={isSelected}
                className={`group relative min-h-[180px] overflow-hidden rounded-2xl border-2 p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-amber/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:min-h-[200px] sm:p-6 touch-manipulation ${
                  isSelected
                    ? "border-accent-amber bg-gradient-to-br from-accent-amber/20 to-accent-amber/10 shadow-xl shadow-accent-amber/20"
                    : isDisabled
                      ? "cursor-not-allowed border-border/60 bg-card/20 opacity-40"
                      : "border-border/80 bg-card/40 backdrop-blur-sm hover:border-accent-blue/50 hover:bg-card/60"
                }`}
              >
                {!isDisabled && !shouldReduceMotion && (
                  <m.div
                    className={`absolute inset-0 ${
                      isSelected
                        ? "bg-gradient-to-br from-accent-amber/10 to-accent-amber/5"
                        : "bg-gradient-to-br from-accent-blue/10 to-accent-blue/5"
                    } opacity-0 group-hover:opacity-100 transition-opacity`}
                    initial={false}
                  />
                )}

                <div className="relative z-10">
                  <div className="mb-3 flex items-start justify-between sm:mb-4">
                    <div
                      className={`p-2.5 sm:p-3 rounded-xl ${
                        isSelected
                          ? "bg-accent-amber shadow-lg shadow-accent-amber/30"
                          : isDisabled
                            ? "bg-card/40"
                            : "border border-border/80 bg-card/70 group-hover:bg-accent-blue/20"
                      } transition-all`}
                    >
                      {Icon && (
                        <Icon
                          className={`w-5 h-5 sm:w-6 sm:h-6 ${
                            isSelected
                              ? "text-primary-foreground"
                              : isDisabled
                                ? "text-muted-foreground"
                                : "text-accent-blue"
                          }`}
                        />
                      )}
                    </div>

                    <m.div
                      initial={false}
                      animate={
                        shouldReduceMotion
                          ? { scale: isSelected ? 1 : 0.8 }
                          : {
                              scale: isSelected ? 1 : 0.8,
                            }
                      }
                      className={`flex h-5 w-5 items-center justify-center rounded-full border-2 sm:h-6 sm:w-6 ${
                        isSelected
                          ? "border-accent-amber bg-accent-amber"
                          : "border-border/60 bg-card/60"
                      }`}
                    >
                      {isSelected && (
                        <Check className="h-3.5 w-3.5 text-primary-foreground sm:h-4 sm:w-4" />
                      )}
                    </m.div>
                  </div>

                  <h3
                    className={`text-lg sm:text-xl mb-1.5 sm:mb-2 ${
                      isSelected
                        ? "text-accent-amber"
                        : isDisabled
                          ? "text-muted-foreground"
                          : "text-foreground"
                    } transition-colors leading-tight`}
                  >
                    {option.label}
                  </h3>

                  {option.description && (
                    <p
                      className={`text-xs sm:text-sm ${
                        isDisabled ? "text-muted-foreground" : "text-muted-foreground"
                      } mb-2 sm:mb-3 leading-snug`}
                    >
                      {option.description}
                    </p>
                  )}

                  <m.div
                    initial={
                      shouldReduceMotion ? false : { height: 0, opacity: 0 }
                    }
                    animate={{
                      height: isHovered || isSelected ? "auto" : 0,
                      opacity: isHovered || isSelected ? 1 : 0,
                    }}
                    transition={shouldReduceMotion ? undefined : { duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="border-t border-border/70 pt-2 sm:pt-3">
                      {option.detailedDescription && (
                        <p className="mb-2 text-xs leading-relaxed text-muted-foreground sm:mb-3">
                          {option.detailedDescription}
                        </p>
                      )}

                      {option.benefits && option.benefits.length > 0 && (
                        <div className="space-y-1 sm:space-y-1.5">
                          {option.benefits.map((benefit) => (
                            <div
                              key={benefit}
                              className="flex items-center gap-2 text-xs"
                            >
                              <div
                                className={`w-1 h-1 rounded-full flex-shrink-0 ${
                                  isSelected ? "bg-accent-amber" : "bg-accent-blue"
                                }`}
                              />
                              <span className="text-muted-foreground">{benefit}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </m.div>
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

        <m.button
          type="button"
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={shouldReduceMotion ? undefined : { delay: 0.3 }}
          whileHover={
            shouldReduceMotion
              ? undefined
              : { scale: selected.length > 0 && !isSubmitting ? 1.02 : 1 }
          }
          whileTap={
            shouldReduceMotion
              ? undefined
              : { scale: selected.length > 0 && !isSubmitting ? 0.98 : 1 }
          }
          onClick={handleNext}
          disabled={selected.length < minSelections || isSubmitting}
          aria-busy={isSubmitting}
          className={`flex w-full items-center justify-center gap-2 rounded-full border-2 px-6 py-3.5 text-base transition-all sm:px-8 sm:py-4 sm:text-lg touch-manipulation ${
            selected.length >= minSelections && !isSubmitting
              ? "border-accent-amber/50 bg-gradient-to-r from-accent-amber to-accent-amber/70 font-medium text-primary-foreground hover:shadow-2xl hover:shadow-accent-amber/20 active:shadow-accent-amber/40"
              : "cursor-not-allowed border-border/80 bg-card/40 text-muted-foreground opacity-40"
          }`}
        >
          <span>{isSubmitting ? "Guardando" : "Continuar con la configuración"}</span>
          {isSubmitting ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground" />
          ) : (
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
          )}
        </m.button>
      </m.div>
    </LazyMotion>
  );
}
