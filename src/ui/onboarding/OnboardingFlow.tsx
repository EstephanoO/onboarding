"use client";

import { Suspense, lazy, useCallback, useEffect } from "react";
import type { ComponentProps } from "react";
import { LazyMotion, domAnimation, m, AnimatePresence } from "motion/react";
import { ChevronLeft } from "lucide-react";

import { getRoleOptionsByLevel, onboardingSteps } from "@/src/onboarding/config/steps";
import { useOnboardingFlow } from "@/src/onboarding/hooks/useOnboardingFlow";

import { ProgressBar } from "./ProgressBar";
import { StepInfo } from "./StepInfo";
import { StepSingleChoice } from "./StepSingleChoice";
import { AnimatedBackground } from "./AnimatedBackground";

type StepSearchSelectProps = ComponentProps<
  typeof import("./StepSearchSelect").StepSearchSelect
>;

type StepMultipleChoiceProps = ComponentProps<
  typeof import("./StepMultipleChoice").StepMultipleChoice
>;

type StepFormProps = ComponentProps<typeof import("./StepForm").StepForm>;

type StepSearchSelectValue = Parameters<StepSearchSelectProps["onNext"]>[0];
type StepMultipleChoiceValue = Parameters<StepMultipleChoiceProps["onNext"]>[0];
type StepFormValue = Parameters<StepFormProps["onNext"]>[0];

const StepSearchSelect = lazy(() =>
  import("./StepSearchSelect").then((mod) => ({
    default: mod.StepSearchSelect,
  })),
);
const StepMultipleChoice = lazy(
  () =>
    import("./StepMultipleChoice").then((mod) => ({
      default: mod.StepMultipleChoice,
    })),
);
const StepForm = lazy(
  () => import("./StepForm").then((mod) => ({ default: mod.StepForm })),
);
const CompletionScreen = lazy(
  () => import("./CompletionScreen").then((mod) => ({
    default: mod.CompletionScreen,
  })),
);

const preloadStepAssets = (stepId?: string) => {
  if (!stepId) return;
  switch (stepId) {
    case "politicalParty":
      void import("./StepSearchSelect");
      break;
    case "campaignProfile":
      void import("./StepForm");
      break;
    case "campaignStrategy":
    case "strategyCombination":
      void import("./StepMultipleChoice");
      break;
    default:
      if (stepId) {
        void import("./StepSingleChoice");
      }
      break;
  }
};

const StepLoading = () => (
  <div className="w-full max-w-4xl animate-pulse rounded-3xl border border-border/80 bg-card/40 px-6 py-10 text-center text-sm text-muted-foreground">
    Cargando paso...
  </div>
);

const DEFAULT_MAX_SELECTIONS = 999;
const DEFAULT_MIN_SELECTIONS = 1;

export function OnboardingFlow() {
  const {
    currentStep,
    currentStepIndex,
    isComplete,
    onboardingData,
    partyOptions,
    nextStepId,
    isFinishing,
    handleStepData,
    handleBack,
    handleFinish,
  } = useOnboardingFlow();

  useEffect(() => {
    if (!nextStepId || typeof window === "undefined") return;
    const idleCallback = window.requestIdleCallback ?? null;
    if (idleCallback) {
      idleCallback(() => preloadStepAssets(nextStepId), { timeout: 600 });
    } else {
      preloadStepAssets(nextStepId);
    }
  }, [nextStepId]);

  const getStepKey = useCallback(
    (step: typeof currentStep) => {
      if (!step) return "";
      if (step.id === "politicalRole" && onboardingData.politicalLevel) {
        return `${step.id}-${onboardingData.politicalLevel}`;
      }
      if (step.id === "strategyCombination" && onboardingData.campaignStrategy) {
        return `${step.id}-${onboardingData.campaignStrategy}`;
      }
      return step.id;
    },
    [onboardingData.politicalLevel, onboardingData.campaignStrategy],
  );

  if (!currentStep) {
    return <div className="text-foreground">Error: Step not found</div>;
  }

  return (
    <AnimatedBackground>
      <LazyMotion features={domAnimation}>
        <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
          {!isComplete && (
            <div className="mb-6 sm:mb-8">
              <m.button
                type="button"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                whileHover={{ scale: 1.05, x: -5 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleBack}
                className="mb-4 flex min-h-[44px] items-center gap-2 text-muted-foreground transition-colors hover:text-accent-amber sm:mb-6 group touch-manipulation"
              >
                <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                <span className="text-sm sm:text-base">Volver</span>
              </m.button>
              <ProgressBar
                currentStep={currentStepIndex}
                totalSteps={onboardingSteps.length}
                onboardingSteps={onboardingSteps}
              />
            </div>
          )}

          <div className="flex items-center justify-center min-h-[420px] sm:min-h-[500px]">
            <AnimatePresence mode="wait">
              {isComplete ? (
                <Suspense fallback={<StepLoading />}>
                  <CompletionScreen
                    key="complete"
                    onFinish={handleFinish}
                    isLoading={isFinishing}
                  />
                </Suspense>
              ) : (
                <m.div
                  key={getStepKey(currentStep)}
                  className="w-full flex justify-center"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <Suspense fallback={<StepLoading />}>
                    {currentStep.type === "info" && (
                      <StepInfo
                        title={currentStep.title}
                        onNext={() => handleStepData()}
                      />
                    )}
                    {currentStep.id === "politicalParty" && (
                      <StepSearchSelect
                        title={currentStep.title}
                        subtitle={currentStep.subtitle}
                        options={partyOptions}
                        guideText={currentStep.guideText}
                        onNext={(selectedId: StepSearchSelectValue) =>
                          handleStepData(selectedId)
                        }
                      />
                    )}
                    {currentStep.type === "single-select" &&
                      currentStep.id !== "politicalParty" && (
                        <StepSingleChoice
                          title={currentStep.title}
                          subtitle={currentStep.subtitle}
                          options={(() => {
                            if (currentStep.id === "politicalRole") {
                              return getRoleOptionsByLevel(
                                onboardingData.politicalLevel,
                              );
                            }
                            if (currentStep.id === "strategyCombination") {
                              return onboardingData.campaignStrategy === "MIXTO"
                                ? currentStep.options || []
                                : [];
                            }
                            return currentStep.options || [];
                          })()}
                          guideText={currentStep.guideText}
                          onNext={(selectedId: StepSearchSelectValue) =>
                            handleStepData(selectedId)
                          }
                        />
                      )}
                    {currentStep.type === "multi-select" &&
                      currentStep.options && (
                        <StepMultipleChoice
                          title={currentStep.title}
                          subtitle={currentStep.subtitle}
                          options={currentStep.options}
                          guideText={currentStep.guideText}
                          maxSelections={DEFAULT_MAX_SELECTIONS}
                          minSelections={DEFAULT_MIN_SELECTIONS}
                          onNext={(selectedIds: StepMultipleChoiceValue) =>
                            handleStepData(selectedIds)
                          }
                        />
                      )}
                    {currentStep.type === "form" && currentStep.fields && (
                      <StepForm
                        title={currentStep.title}
                        subtitle={currentStep.subtitle}
                        guideText={currentStep.guideText}
                        fields={currentStep.fields}
                        onNext={(formData: StepFormValue) =>
                          handleStepData(formData)
                        }
                      />
                    )}
                  </Suspense>
                </m.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </LazyMotion>
    </AnimatedBackground>
  );
}
