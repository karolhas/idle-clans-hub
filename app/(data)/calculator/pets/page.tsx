"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import CalculatorHeader from "@/components/calculator/CalculatorHeader";
import PetCalculator from "@/components/calculator/PetCalculator";
import Notice from "@/components/ui/Notice";
import { usePetLeaderboardQuery } from "@/hooks/queries/useLeaderboardProfileQuery";
import { usePlayerQuery } from "@/hooks/queries/usePlayerQuery";
import { useSavedUsername } from "@/hooks/useSavedUsername";
import { toLeaderboardMode } from "@/utils/player/leaderboardMode";

export default function PetCalculatorPage() {
  const [playerName, setPlayerName] = useState("");
  const [username, setUsername] = useSavedUsername(setPlayerName);

  const { data: player, isFetching, error } = usePlayerQuery(
    playerName || undefined
  );
  const pets = usePetLeaderboardQuery(
    player?.username,
    toLeaderboardMode(player?.gameMode)
  );

  const petExperiences = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(pets.data?.fields ?? {}).map(([skill, { score }]) => [
          skill.toLowerCase(),
          score,
        ])
      ),
    [pets.data]
  );

  return (
    <>
      <CalculatorHeader
        current="pets"
        title="Pet calculator"
        player={player}
        username={username}
        onUsernameChange={setUsername}
        onSubmit={() => setPlayerName(username.trim())}
        isLoading={isFetching || pets.isLoading}
      >
        How long a pet needs to reach a level or an amount of XP, and which task
        gives the most XP or gold. Pets work four times slower than a player
        without boosts. More in the{" "}
        <Link href="/guides/how-to-use-pet-calculator" className="ic-link">
          pet calculator guide
        </Link>
        .
      </CalculatorHeader>

      {(error || pets.error) && (
        <Notice isError>
          {error?.message ??
            "Pet XP did not load. You can still enter it below."}
        </Notice>
      )}
      {player && pets.data === null && (
        <Notice>
          {player.username} has no pets in the ranking, so enter the pet XP
          below.
        </Notice>
      )}

      {/* The key drops values typed for the previous player */}
      <PetCalculator
        key={player?.username ?? ""}
        player={player}
        petExperiences={petExperiences}
      />
    </>
  );
}
