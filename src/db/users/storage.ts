import { userRecordsSchema } from "@/src/db/users/schema";
import { usersSeed } from "@/src/db/users/seed";
import type { UserRecord } from "@/src/db/users/types";

export const USERS_UPDATED_EVENT = "mv.users.updated";
const STORAGE_KEY = "mv.users";

export type UserStorageAdapter = {
  load: () => UserRecord[];
  save: (user: UserRecord) => UserRecord[];
  saveAll: (users: UserRecord[]) => UserRecord[];
  remove: (id: string) => UserRecord[];
  hasUsers: () => boolean;
  reset?: () => void;
};

const normalizeUsers = (value: unknown) => {
  const result = userRecordsSchema.safeParse(value);
  return result.success ? result.data : usersSeed;
};

const localStorageAdapter: UserStorageAdapter = {
  load: () => {
    if (typeof window === "undefined") {
      return usersSeed;
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return usersSeed;
    try {
      return normalizeUsers(JSON.parse(raw));
    } catch {
      return usersSeed;
    }
  },
  save: (user) => {
    if (typeof window === "undefined") {
      return usersSeed;
    }
    const stored = localStorageAdapter.load();
    const next = [user, ...stored.filter((item) => item.id !== user.id)];
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(USERS_UPDATED_EVENT));
    return next;
  },
  saveAll: (users) => {
    if (typeof window === "undefined") {
      return usersSeed;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
    window.dispatchEvent(new Event(USERS_UPDATED_EVENT));
    return users;
  },
  remove: (id) => {
    if (typeof window === "undefined") {
      return usersSeed;
    }
    const stored = localStorageAdapter.load();
    const next = stored.filter((item) => item.id !== id);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(USERS_UPDATED_EVENT));
    return next;
  },
  hasUsers: () => {
    return localStorageAdapter.load().length > 0;
  },
  reset: () => {
    if (typeof window === "undefined") {
      return;
    }
    window.localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event(USERS_UPDATED_EVENT));
  },
};

let activeUserStorage: UserStorageAdapter = localStorageAdapter;

export const userStorage = {
  load: () => activeUserStorage.load(),
  save: (user: UserRecord) => activeUserStorage.save(user),
  saveAll: (users: UserRecord[]) => activeUserStorage.saveAll(users),
  remove: (id: string) => activeUserStorage.remove(id),
  hasUsers: () => activeUserStorage.hasUsers(),
  setAdapter: (adapter: UserStorageAdapter) => {
    activeUserStorage = adapter;
  },
  resetAdapter: () => {
    activeUserStorage = localStorageAdapter;
  },
  reset: () => activeUserStorage.reset?.(),
};
