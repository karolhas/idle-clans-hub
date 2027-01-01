"use client";

import type { PickedUpgrades } from "@/utils/upgrades/planner";
import {
  NO_PLANS,
  parseUpgradePlans,
  type SavedUpgradePlans,
} from "@/utils/upgrades/savedPlans";
import { STORAGE_KEYS } from "@/utils/preferences/storageKeys";
import { createLocalStore } from "./localStore";

/** Upgrades that the player wants to buy, for each character. */
const store = createLocalStore<SavedUpgradePlans>({
  key: STORAGE_KEYS.upgradePlans,
  fallback: NO_PLANS,
  parse: parseUpgradePlans,
  serialize: JSON.stringify,
});

const NOTHING_PICKED: { gold: number; picked: PickedUpgrades } = {
  gold: 0,
  picked: {},
};

const toKey = (username: string) => username.toLowerCase();

export const useUpgradePlan = (username: string) =>
  store.use()[toKey(username)] ?? NOTHING_PICKED;

export const saveUpgradePlan = (
  username: string,
  change: Partial<typeof NOTHING_PICKED>
) => {
  const plans = store.get();
  const key = toKey(username);
  store.set({
    ...plans,
    [key]: { ...(plans[key] ?? NOTHING_PICKED), ...change },
  });
};
