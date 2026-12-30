import type { GameMode } from "@/types/leaderboard.types";

/** Ranking that a profile's game mode belongs to. */
export const toLeaderboardMode = (gameMode: string | undefined): GameMode => {
  if (gameMode === "ironman") return "ironman";
  if (gameMode === "groupironman" || gameMode === "group_ironman")
    return "groupironman";
  return "default";
};
