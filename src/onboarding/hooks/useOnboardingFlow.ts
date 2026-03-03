"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { FlowOption, OnboardingContext } from "@/src/onboarding/types";
import { onboardingSteps } from "@/src/onboarding/config/steps";
import { createLocalStorageAdapter } from "@/src/onboarding/storage";
import { OnboardingTransformer } from "@/src/onboarding/services/transformer";
import {
  loadPartyOptions,
  getPartyOptionsCache,
} from "@/src/onboarding/services/party-options";
import { createClientRecord, clientStorage } from "@/src/onboarding/storage/clients";
import { authStorage } from "@/src/auth/storage";

const storage = createLocalStorageAdapter();

export type UseOnboardingFlowResult = {
  currentStep: (typeof onboardingSteps)[number] | undefined;
  currentStepIndex: number;
  isComplete: boolean;
  onboardingData: OnboardingContext;
  partyOptions: FlowOption[];
  canGoBack: boolean;
  nextStepId?: string;
  isFinishing: boolean;
  handleStepData: (stepData?: unknown) => void;
  handleBack: () => void;
  handleFinish: () => Promise<void>;
};

export function useOnboardingFlow(): UseOnboardingFlowResult {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [onboardingData, setOnboardingData] = useState<OnboardingContext>(() =>
    storage.load() || {},
  );
  const [partyOptions, setPartyOptions] = useState<FlowOption[]>(
    getPartyOptionsCache(),
  );
  const [isFinishing, setIsFinishing] = useState(false);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const router = useRouter();

  const currentStep = onboardingSteps[currentStepIndex];
  const canGoBack = currentStepIndex > 0 && !isComplete;
  const nextStepId = onboardingSteps[currentStepIndex + 1]?.id;

  useEffect(() => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    saveTimeoutRef.current = setTimeout(() => {
      if (typeof window === "undefined") return;
      const idleCallback = window.requestIdleCallback ?? null;
      if (idleCallback) {
        idleCallback(() => storage.save(onboardingData), { timeout: 500 });
      } else {
        storage.save(onboardingData);
      }
    }, 300);
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [onboardingData]);

  useEffect(() => {
    let isActive = true;
    if (currentStep?.id === "politicalParty") {
      loadPartyOptions()
        .then((options) => {
          if (isActive) {
            setPartyOptions(options);
          }
        })
        .catch(() => null);
    }

    if (currentStep?.id === "politicalRole") {
      if (typeof window !== "undefined") {
        window.requestIdleCallback?.(() => {
          void loadPartyOptions();
        });
      }
    }

    return () => {
      isActive = false;
    };
  }, [currentStep?.id]);

  const handleStepData = useCallback(
    (stepData?: unknown) => {
      if (!currentStep) return;

      if (stepData !== undefined) {
        setOnboardingData((prev) => ({
          ...prev,
          [currentStep.id]: stepData,
        }));
      }

      if (currentStep.id === "politicalLevel") {
        setOnboardingData((prev) => {
          const next = { ...prev };
          delete next.politicalRole;
          delete next.politicalParty;
          return next;
        });
      }

      if (currentStep.id === "politicalRole") {
        setOnboardingData((prev) => {
          const next = { ...prev };
          delete next.politicalParty;
          return next;
        });
      }

      if (currentStep.id === "campaignStrategy") {
        setOnboardingData((prev) => {
          const next = { ...prev };
          delete next.strategyAssignments;
          delete next.strategyCombination;
          return next;
        });
      }

      setCurrentStepIndex((prev) => {
        const nextIndex = Math.min(prev + 1, onboardingSteps.length - 1);
        return nextIndex;
      });

      const isLastStep = currentStepIndex + 1 >= onboardingSteps.length;
      const shouldSkipCombination =
        currentStep.id === "campaignStrategy" && stepData !== "MIXTO";

      if (shouldSkipCombination) {
        setCurrentStepIndex((prev) => {
          const jumpIndex = Math.min(prev + 2, onboardingSteps.length - 1);
          return jumpIndex;
        });
      }

      if (isLastStep || shouldSkipCombination) {
        const finalIndex = shouldSkipCombination
          ? currentStepIndex + 2
          : currentStepIndex + 1;
        if (finalIndex >= onboardingSteps.length) {
          setIsComplete(true);
        }
      }
    },
    [currentStep, currentStepIndex],
  );

  const handleBack = useCallback(() => {
    if (!canGoBack) return;
    setCurrentStepIndex((prev) => Math.max(prev - 1, 0));
  }, [canGoBack]);

  const handleFinish = useCallback(async () => {
    if (isFinishing) return;
    setIsFinishing(true);
    try {
      const campaignPlan = OnboardingTransformer.toCampaignPlan(onboardingData);
      storage.save(onboardingData);
      storage.savePlan(campaignPlan);
      const clientRecord = createClientRecord(campaignPlan);
      clientStorage.save(clientRecord);

      const session = authStorage.load();
      if (session) {
        await fetch("/api/onboarding", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: session.userId, profile: onboardingData }),
        });
      }
    } finally {
      setIsFinishing(false);
    }

    router.push("/dashboard");
  }, [onboardingData, router, isFinishing]);

  return {
    currentStep,
    currentStepIndex,
    isComplete,
    onboardingData,
    partyOptions,
    canGoBack,
    nextStepId,
    isFinishing,
    handleStepData,
    handleBack,
    handleFinish,
  };
}
