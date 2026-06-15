import { nanoid } from "nanoid";

export function generateId(prefix?: string): string {
  const id = nanoid(10);
  return prefix ? `${prefix}-${id}` : id;
}

export function resetStorageKeys(keys: string[]): void {
  if (typeof window === "undefined") return;
  keys.forEach((key) => localStorage.removeItem(key));
}

export const STORAGE_KEYS = {
  app: "makediff-app",
  deals: "makediff-deals",
  proposals: "makediff-proposals",
  tasks: "makediff-tasks",
  calls: "makediff-calls",
  library: "makediff-library",
  settings: "makediff-settings",
  assistant: "makediff-assistant",
  wizard: "makediff-wizard",
} as const;
