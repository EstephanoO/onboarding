import { createOnboardingStorageAdapter } from "@/src/db/onboarding/storage";
import type { OnboardingStorage } from "@/src/db/onboarding/storage";

export type { OnboardingStorage };

export function createLocalStorageAdapter(): OnboardingStorage {
  return createOnboardingStorageAdapter();
}
