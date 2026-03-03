"use client";

import { LazyMotion, domAnimation, m, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import type { OnboardingStep } from "@/src/onboarding/types";

const PROGRESS_BAR_ANIMATION_DURATION = 0.5;
const SHIMMER_ANIMATION_DURATION = 2;
const STEP_INDICATOR_ANIMATION_DELAY = 0.05;
const STEP_INDICATOR_PULSE_DURATION = 0.5;
const STEP_INDICATOR_PULSE_REPEAT_DELAY = 1;
const STEP_COUNTER_ANIMATION_DELAY = 0.3;

interface ProgressBarProps {
  currentStep: number;
  totalSteps: number;
  hiddenStepIds?: string[];
  onboardingSteps?: OnboardingStep[];
}

export function ProgressBar({
  currentStep,
  totalSteps,
  hiddenStepIds = [],
  onboardingSteps,
}: ProgressBarProps) {
  const shouldReduceMotion = useReducedMotion();
  let visibleStepCount = 0;
  let visibleCurrentStep = 0;

  if (onboardingSteps) {
    for (let i = 0; i < onboardingSteps.length; i += 1) {
      if (!hiddenStepIds.includes(onboardingSteps[i].id)) {
        visibleStepCount += 1;
      }
    }

    let visibleIndex = 0;
    for (let i = 0; i < onboardingSteps.length; i += 1) {
      const step = onboardingSteps[i];
      if (i === currentStep) {
        visibleCurrentStep = visibleIndex;
        break;
      }
      if (!hiddenStepIds.includes(step.id)) {
        visibleIndex += 1;
      }
    }
  } else {
    visibleStepCount = totalSteps - hiddenStepIds.length;
    visibleCurrentStep = currentStep;
  }

  const progress = ((visibleCurrentStep + 1) / visibleStepCount) * 100;

  return (
    <LazyMotion features={domAnimation}>
      <div className="w-full">
        <div className="relative mb-3 h-1.5 overflow-hidden rounded-full border border-border bg-card/60 sm:mb-4 sm:h-2">
          <m.div
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-accent-amber to-accent-amber/70"
            initial={shouldReduceMotion ? false : { width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={
              shouldReduceMotion
                ? undefined
                : {
                    duration: PROGRESS_BAR_ANIMATION_DURATION,
                    ease: "easeOut" as const,
                  }
            }
          >
            {!shouldReduceMotion && (
              <m.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-foreground/30 to-transparent"
                animate={{ x: ["-100%", "200%"] }}
                transition={{
                  duration: SHIMMER_ANIMATION_DURATION,
                  repeat: Infinity,
                  ease: "linear" as const,
                }}
              />
            )}
          </m.div>
        </div>

        <div className="flex justify-between items-center">
          {Array.from({ length: visibleStepCount }).map((_, stepIndex) => {
            const stepNumber = stepIndex + 1;
            return (
              <m.div
                key={`visible-step-${stepNumber}`}
                className="flex flex-col items-center gap-1"
                initial={shouldReduceMotion ? false : { opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={
                  shouldReduceMotion
                    ? undefined
                    : { delay: stepIndex * STEP_INDICATOR_ANIMATION_DELAY }
                }
              >
                <m.div
                  className={`flex h-6 w-6 items-center justify-center rounded-full border-2 sm:h-8 sm:w-8 ${
                    stepIndex <= visibleCurrentStep
                      ? "border-accent-amber/50 bg-gradient-to-br from-accent-amber to-accent-amber/70 shadow-lg shadow-accent-amber/20"
                      : "border-border bg-card/60"
                  }`}
                  animate={
                    shouldReduceMotion || stepIndex !== visibleCurrentStep
                      ? { scale: 1 }
                      : { scale: [1, 1.1, 1] }
                  }
                  transition={
                    shouldReduceMotion || stepIndex !== visibleCurrentStep
                      ? undefined
                      : {
                          duration: STEP_INDICATOR_PULSE_DURATION,
                          repeat: Infinity,
                          repeatDelay: STEP_INDICATOR_PULSE_REPEAT_DELAY,
                        }
                  }
                >
                  {stepIndex < visibleCurrentStep ? (
                    <Check className="h-3 w-3 text-primary-foreground sm:h-4 sm:w-4" />
                  ) : (
                    <span
                      className={`text-[10px] sm:text-xs ${
                        stepIndex === visibleCurrentStep
                          ? "font-semibold text-primary-foreground"
                          : "text-muted-foreground"
                      }`}
                    >
                      {stepNumber}
                    </span>
                  )}
                </m.div>
              </m.div>
            );
          })}
        </div>

        <m.div
          className="mt-2 text-center text-xs text-muted-foreground sm:mt-3 sm:text-sm"
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={
            shouldReduceMotion
              ? undefined
              : { delay: STEP_COUNTER_ANIMATION_DELAY }
          }
        >
          Fase {visibleCurrentStep + 1} de {visibleStepCount}
        </m.div>
      </div>
    </LazyMotion>
  );
}
