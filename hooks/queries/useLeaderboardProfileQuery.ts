import { useQuery } from "@tanstack/react-query";
import {
    fetchClanLeaderboardProfile,
    fetchLeaderboardProfile,
    fetchPetLeaderboardProfile,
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

export function usePetLeaderboardQuery(
    username: string | undefined,
    gameMode: GameMode
) {
    return useQuery<LeaderboardProfile | null, Error>({
        queryKey: ["leaderboard-profile", "pet", gameMode, username],
        queryFn: () => fetchPetLeaderboardProfile(username!, gameMode),
        enabled: Boolean(username),
        staleTime: 5 * 60 * 1000,
    });
}

export function useClanLeaderboardQuery(clanName: string | undefined) {
    return useQuery<LeaderboardProfile | null, Error>({
        queryKey: ["leaderboard-profile", "clan", clanName],
        queryFn: () => fetchClanLeaderboardProfile(clanName!),
        enabled: Boolean(clanName),
    });
}
