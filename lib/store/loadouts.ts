"use client";

import {
  NO_LOADOUTS,
  parseLoadouts,
  type SavedLoadouts,
} from "@/utils/calculator/loadouts";
import { STORAGE_KEYS } from "@/utils/preferences/storageKeys";
import { createLocalStore } from "./localStore";

/** Gear sets for the combat calculator. They stay in this browser. */
export const loadoutStore = createLocalStore<SavedLoadouts>({
  key: STORAGE_KEYS.loadouts,
  fallback: NO_LOADOUTS,
  parse: parseLoadouts,
  serialize: JSON.stringify,
});
