"use client";

import { useCharacters } from "@/lib/store/characters";
import { isSameName } from "@/utils/player/characters";
import { getSearchPath } from "@/utils/search/searchPath";

export const LOADOUTS_TAB = "loadouts" as const;

/** Whether the player is one of those saved in this browser. */
export function useIsMyCharacter(username: string | undefined): boolean {
  const { list } = useCharacters();
  return (
    username !== undefined &&
    list.some(({ name }) => isSameName(name, username))
  );
}

/** Where the loadouts are set up; only the player's own profiles have it. */
export function useLoadoutsPath(
  username: string | undefined
): string | undefined {
  const isMine = useIsMyCharacter(username);
  return isMine && username
    ? `${getSearchPath("player", username)}?tab=${LOADOUTS_TAB}`
    : undefined;
}
