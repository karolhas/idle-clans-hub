"use client";

import {
  isCount,
  NO_DROP_COUNTS,
  parseDropCounts,
  type DropCounts,
} from "@/utils/bosses/dropCounts";
import { STORAGE_KEYS } from "@/utils/preferences/storageKeys";
import { createLocalStore } from "./localStore";

/** How many of each rare drop the player got. The game does not tell it. */
const store = createLocalStore<DropCounts>({
  key: STORAGE_KEYS.dropCounts,
  fallback: NO_DROP_COUNTS,
  parse: parseDropCounts,
  serialize: JSON.stringify,
});

const NO_COUNTS: Record<string, number> = {};
const toKey = (username: string) => username.toLowerCase();

/** By item id; items that the player did not fill in are missing. */
export const useDropCounts = (username: string): Record<string, number> =>
  store.use()[toKey(username)] ?? NO_COUNTS;

/** Anything that is not a count, such as null, clears the item. */
export const saveDropCount = (
  username: string,
  itemId: number,
  count: number | null
) => {
  const saved = store.get();
  const key = toKey(username);
  const counts = { ...saved[key] };
  if (isCount(count)) counts[itemId] = count;
  else delete counts[itemId];
  store.set({ ...saved, [key]: counts });
};
