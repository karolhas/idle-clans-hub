import { useQuery } from "@tanstack/react-query";
import { fetchPlayerExperience } from "@/lib/api/apiService";
import type { PlayerExperience } from "@/types/clan.types";
import type { Player } from "@/types/player.types";

/** Works only for players in a clan, because clans are what the game counts. */
export function usePlayerExperienceQuery(
  player: Player | undefined,
  hours: number
) {
  const clanName = player?.guildName;
  // Like clan logs, it only knows the name the account was created with
  const username = player?.userId || player?.username;

  return useQuery<PlayerExperience | null, Error>({
    queryKey: ["player-experience", clanName, username, hours],
    queryFn: () => fetchPlayerExperience(clanName!, username!, hours),
    enabled: Boolean(clanName && username),
  });
}
