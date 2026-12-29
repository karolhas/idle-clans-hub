import { useQuery } from "@tanstack/react-query";
import { fetchClanLogs, fetchPlayerProfile } from "@/lib/api/apiService";
import type { ClanLog } from "@/types/clan.types";

export type LogsMode = "clan" | "player";

export const MAX_LOGS = 500;

async function fetchPlayerLogs(playerName: string): Promise<ClanLog[]> {
    const { guildName } = await fetchPlayerProfile(playerName);
    if (!guildName) throw new Error("Player is not in a clan.");
    return fetchClanLogs(guildName, MAX_LOGS, playerName);
}

const byNewest = (a: ClanLog, b: ClanLog) =>
    Date.parse(b.timestamp) - Date.parse(a.timestamp);

export function useLogsQuery(mode: LogsMode, name: string) {
    return useQuery<ClanLog[], Error>({
        queryKey: ["logs", mode, name],
        queryFn: async () => {
            const logs =
                mode === "player"
                    ? await fetchPlayerLogs(name)
                    : await fetchClanLogs(name, MAX_LOGS);
            return logs.sort(byNewest);
        },
        enabled: Boolean(name),
        staleTime: 60 * 1000,
        refetchOnWindowFocus: false,
        retry: false,
    });
}
