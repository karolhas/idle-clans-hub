import { useQuery } from "@tanstack/react-query";
import { fetchLeaderboard } from "@/lib/api/apiService";
import type {
  GameMode,
  LeaderboardEntry,
  LeaderboardStat,
} from "@/types/leaderboard.types";

/** The player one place higher in a ranking. */
export function useNextRankQuery(
  gameMode: GameMode,
  stat: string,
  rank: number
) {
  return useQuery<LeaderboardEntry | null, Error>({
    queryKey: ["next-rank", gameMode, stat, rank],
    queryFn: async () => {
      const { entries } = await fetchLeaderboard(
        gameMode,
        "player",
        "skills",
        stat as LeaderboardStat,
        rank - 1,
        1
      );
      return entries[0] ?? null;
    },
  });
}
