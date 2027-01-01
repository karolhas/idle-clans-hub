import { useQuery } from "@tanstack/react-query";
import { fetchRareDrops } from "@/lib/api/apiService";
import type { Player, RareDrop } from "@/types/player.types";

export function useRareDropsQuery({ userId, username }: Player) {
  // Like clan logs, it only knows the name the account was created with
  const name = userId || username;

  return useQuery<RareDrop[], Error>({
    queryKey: ["rare-drops", name],
    queryFn: () => fetchRareDrops(name),
    staleTime: 5 * 60 * 1000,
  });
}
