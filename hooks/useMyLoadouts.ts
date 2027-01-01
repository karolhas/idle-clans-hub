"use client";

import { loadoutStore } from "@/lib/store/loadouts";
import type { SavedLoadout } from "@/utils/calculator/loadouts";
import { useIsMyCharacter } from "./useLoadoutsPath";

const NO_LOADOUTS: SavedLoadout[] = [];

/** Saved loadouts, unless the player is someone else. */
export function useMyLoadouts(username: string | undefined): SavedLoadout[] {
  const { list } = loadoutStore.use();
  return useIsMyCharacter(username) ? list : NO_LOADOUTS;
}
