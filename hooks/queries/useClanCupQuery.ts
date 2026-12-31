import { useQuery } from "@tanstack/react-query";
import {
    fetchClanCupStandings,
    fetchPreviousCupCredits,
} from "@/lib/api/apiService";
import type { ClanCupStanding } from "@/types/clan.types";

export function useClanCupQuery(clanName: string, previousCup: boolean) {
    return useQuery<ClanCupStanding[], Error>({
        queryKey: ["clan-cup", clanName, previousCup],
        queryFn: () => fetchClanCupStandings(clanName, previousCup),
        enabled: Boolean(clanName),
    });
}

export function usePreviousCupCreditsQuery(clanName: string, enabled: boolean) {
    return useQuery<number | null, Error>({
        queryKey: ["clan-cup-credits", clanName],
        queryFn: () => fetchPreviousCupCredits(clanName),
        enabled: enabled && Boolean(clanName),
    });
}
