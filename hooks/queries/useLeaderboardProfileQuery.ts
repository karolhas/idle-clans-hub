import { useQuery } from "@tanstack/react-query";
import {
    fetchClanLeaderboardProfile,
    fetchLeaderboardProfile,
} from "@/lib/api/apiService";
import type { GameMode, LeaderboardProfile } from "@/types/leaderboard.types";

export function usePlayerLeaderboardQuery(
    username: string | undefined,
    gameMode: GameMode
) {
    return useQuery<LeaderboardProfile | null, Error>({
        queryKey: ["leaderboard-profile", "player", gameMode, username],
        queryFn: () => fetchLeaderboardProfile(username!, gameMode),
        enabled: Boolean(username),
    });
}

export function useClanLeaderboardQuery(clanName: string | undefined) {
    return useQuery<LeaderboardProfile | null, Error>({
        queryKey: ["leaderboard-profile", "clan", clanName],
        queryFn: () => fetchClanLeaderboardProfile(clanName!),
        enabled: Boolean(clanName),
    });
}
