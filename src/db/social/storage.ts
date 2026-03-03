import { defaultSocialDataset, normalizeSocialDataset } from "@/src/db/social/normalize";
import type { SocialDataset } from "@/src/db/social/types";

const STORAGE_KEY = "mv.social.dataset";

export type SocialStorageAdapter = {
  load: () => SocialDataset;
  save: (dataset: SocialDataset) => SocialDataset;
  reset?: () => void;
};

const localStorageAdapter: SocialStorageAdapter = {
  load: () => {
    if (typeof window === "undefined") {
      return defaultSocialDataset();
    }
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return defaultSocialDataset();
    try {
      return normalizeSocialDataset(JSON.parse(stored));
    } catch {
      return defaultSocialDataset();
    }
  },
  save: (dataset) => {
    if (typeof window === "undefined") {
      return defaultSocialDataset();
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(dataset));
    return dataset;
  },
  reset: () => {
    if (typeof window === "undefined") {
      return;
    }
    window.localStorage.removeItem(STORAGE_KEY);
  },
};

let activeSocialStorage: SocialStorageAdapter = localStorageAdapter;

export const socialStorage = {
  load: () => activeSocialStorage.load(),
  save: (dataset: SocialDataset) => activeSocialStorage.save(dataset),
  setAdapter: (adapter: SocialStorageAdapter) => {
    activeSocialStorage = adapter;
  },
  resetAdapter: () => {
    activeSocialStorage = localStorageAdapter;
  },
  reset: () => activeSocialStorage.reset?.(),
};
