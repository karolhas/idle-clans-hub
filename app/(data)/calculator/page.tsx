"use client";

import { useState } from "react";
import Link from "next/link";
import { fetchPlayerProfile, fetchClanByName } from "@/lib/api/apiService";
import { parseClanSkills } from "@/utils/parseClanSkills";
import { Player } from "@/types/player.types";
import type { PlayerClan } from "@/types/player.types";
import Calculator from "@/components/calculator/Calculator";
import CalculatorHeader from "@/components/calculator/CalculatorHeader";
import EmptyState from "@/components/ui/EmptyState";
import Notice from "@/components/ui/Notice";
import Skeleton from "@/components/ui/Skeleton";
import { useSavedUsername } from "@/hooks/useSavedUsername";
import { useQueryClient } from "@tanstack/react-query";

export default function CalculatorPage() {
  const [playerData, setPlayerData] = useState<Player | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const fetchProfile = async (nameInput: string) => {
    const name = nameInput.trim();
    if (!name) return;

    setLoading(true);
    setError(null);

    try {
      const player = await queryClient.fetchQuery({
        queryKey: ["player", name],
        queryFn: () => fetchPlayerProfile(name),
        staleTime: 5 * 60 * 1000,
      });

      let clanData = null;
      if (player.guildName) {
        try {
          clanData = await queryClient.fetchQuery({
            queryKey: ["clan", player.guildName],
            queryFn: async () => {
              const raw = await fetchClanByName(player.guildName!);
              return parseClanSkills(raw);
            },
            staleTime: 5 * 60 * 1000,
          });
        } catch (clanErr) {
          console.error("Failed to fetch clan data:", clanErr);
        }
      }
      setPlayerData({
        ...player,
        clan: (clanData as unknown as PlayerClan) || {},
      });
    } catch (err) {
      setError(
        "The profile did not load. Check the name and try again."
      );
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const [username, setUsername] = useSavedUsername(fetchProfile);

  return (
    <>
      <CalculatorHeader
        current="xp"
        title="XP calculator"
        player={playerData}
        username={username}
        onUsernameChange={setUsername}
        onSubmit={() => fetchProfile(username)}
        isLoading={loading}
      >
        The time, tasks and materials between you and a higher level, with all
        your boosts. Load your profile, then pick a skill. More in the{" "}
        <Link href="/guides/how-to-use-xp-calculator" className="ic-link">
          XP calculator guide
        </Link>
        .
      </CalculatorHeader>

      {error && <Notice isError>{error}</Notice>}
      {playerData && <Calculator playerData={playerData} />}
      {!playerData && loading && (
        <Skeleton label="Loading the profile" height={320} />
      )}
      {!playerData && !loading && (
        <EmptyState picture="name" title="Whose levels should it count?">
          Type a player name above. Levels, tools, upgrades and clan bonuses are
          filled in from the profile, and you can change each of them.
        </EmptyState>
      )}
    </>
  );
}
