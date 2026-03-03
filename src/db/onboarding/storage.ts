import { onboardingRecordsSchema } from "@/src/db/onboarding/schema";
import type { OnboardingRecord } from "@/src/db/onboarding/types";
import type { CampaignPlan } from "@/src/onboarding/services/transformer";
import type { OnboardingContext } from "@/src/onboarding/types";
import { userStorage } from "@/src/db/users/storage";

export const onboardingStorageKeys = {
  records: "mv.onboarding.records",
  activeId: "mv.onboarding.activeId",
  activeUserId: "mv.onboarding.activeUserId",
} as const;

export type OnboardingStorage = {
  load: () => OnboardingContext | null;
  save: (data: OnboardingContext) => void;
  loadPlan: () => CampaignPlan | null;
  savePlan: (data: CampaignPlan) => void;
  clear: () => void;
  attachActiveToUser: (userId: string) => void;
  loadActiveRecord: () => OnboardingRecord | null;
};

const nowIso = () => new Date().toISOString();

const buildRecordId = () => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `onboarding-${crypto.randomUUID()}`;
  }
  return `onboarding-${Date.now()}`;
};

const loadRecords = (): OnboardingRecord[] => {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(onboardingStorageKeys.records);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    const result = onboardingRecordsSchema.safeParse(parsed);
    return result.success ? result.data : [];
  } catch {
    return [];
  }
};

const saveRecords = (records: OnboardingRecord[]) => {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(
    onboardingStorageKeys.records,
    JSON.stringify(records),
  );
};

const loadActiveId = () => {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(onboardingStorageKeys.activeId);
};

const setActiveId = (id: string) => {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(onboardingStorageKeys.activeId, id);
};

const loadActiveUserId = () => {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(onboardingStorageKeys.activeUserId);
};

const setActiveUserId = (userId: string) => {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(onboardingStorageKeys.activeUserId, userId);
};

const ensureActiveRecord = (records: OnboardingRecord[]) => {
  const activeId = loadActiveId();
  if (activeId) {
    const record = records.find((item) => item.id === activeId);
    if (record) return { record, records };
  }

  const id = buildRecordId();
  const userId = loadActiveUserId();
  const timestamp = nowIso();
  const record: OnboardingRecord = {
    id,
    userId,
    clientId: null,
    context: {},
    plan: null,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
  const nextRecords = [record, ...records];
  setActiveId(id);
  saveRecords(nextRecords);
  return { record, records: nextRecords };
};

const updateRecord = (
  records: OnboardingRecord[],
  updated: OnboardingRecord,
): OnboardingRecord[] => {
  return records.map((record) => (record.id === updated.id ? updated : record));
};

export const onboardingStorage: OnboardingStorage = {
  load: () => {
    if (typeof window === "undefined") return null;
    const records = loadRecords();
    const { record } = ensureActiveRecord(records);
    return record.context ?? null;
  },
  save: (data) => {
    if (typeof window === "undefined") return;
    const records = loadRecords();
    const { record } = ensureActiveRecord(records);
    const updated: OnboardingRecord = {
      ...record,
      context: data,
      updatedAt: nowIso(),
    };
    saveRecords(updateRecord(records, updated));
  },
  loadPlan: () => {
    if (typeof window === "undefined") return null;
    const records = loadRecords();
    const { record } = ensureActiveRecord(records);
    return record.plan ?? null;
  },
  savePlan: (data) => {
    if (typeof window === "undefined") return;
    const records = loadRecords();
    const { record } = ensureActiveRecord(records);
    const updated: OnboardingRecord = {
      ...record,
      plan: data,
      updatedAt: nowIso(),
    };
    saveRecords(updateRecord(records, updated));
  },
  clear: () => {
    if (typeof window === "undefined") return;
    const records = loadRecords();
    const activeId = loadActiveId();
    if (!activeId) return;
    const nextRecords = records.filter((record) => record.id !== activeId);
    saveRecords(nextRecords);
    window.localStorage.removeItem(onboardingStorageKeys.activeId);
  },
  attachActiveToUser: (userId) => {
    if (typeof window === "undefined") return;
    setActiveUserId(userId);
    const records = loadRecords();
    const { record } = ensureActiveRecord(records);
    const updated: OnboardingRecord = {
      ...record,
      userId,
      updatedAt: nowIso(),
    };
    const nextRecords = updateRecord(records, updated);
    saveRecords(nextRecords);
    const users = userStorage.load();
    const nextUsers = users.map((user) =>
      user.id === userId ? { ...user, onboardingId: updated.id } : user,
    );
    userStorage.saveAll(nextUsers);
  },
  loadActiveRecord: () => {
    if (typeof window === "undefined") return null;
    const records = loadRecords();
    const { record } = ensureActiveRecord(records);
    return record;
  },
};

export const createOnboardingStorageAdapter = () => onboardingStorage;
