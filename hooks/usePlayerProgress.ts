"use client";

import { useMemo } from "react";
import { usePlayerLeaderboardQuery } from "@/hooks/queries/useLeaderboardProfileQuery";
import type { Player } from "@/types/player.types";
import { toLeaderboardMode } from "@/utils/player/leaderboardMode";
import { getBossStats, getSkillStats } from "@/utils/player/playerStats";

/** Skills and bosses of a player with their places in the rankings. */
export function usePlayerProgress(player: Player | undefined) {
  const { data: ranking } = usePlayerLeaderboardQuery(
    player?.username,
    toLeaderboardMode(player?.gameMode)
  );
  const skills = useMemo(
    () => getSkillStats(player?.skillExperiences, ranking),
    [player, ranking]
  );
  const bosses = useMemo(
    () => (player ? getBossStats(player.pvmStats, ranking) : []),
    [player, ranking]
  );
  return {
    skills,
    bosses,
    rank: ranking?.totalLevelResult?.rank,
  };
}
