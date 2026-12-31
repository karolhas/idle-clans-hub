import { useQuery } from "@tanstack/react-query";
import { fetchClanExperience } from "@/lib/api/apiService";
import type { ClanExperience } from "@/types/clan.types";

export function useClanActivityQuery(clanName: string, hours: number) {
    return useQuery<ClanExperience | null, Error>({
        queryKey: ["clan-activity", clanName, hours],
        queryFn: () => fetchClanExperience(clanName, hours),
        enabled: Boolean(clanName),
    });
}
