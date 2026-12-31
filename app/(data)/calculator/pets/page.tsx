"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import CalculatorHeader from "@/components/calculator/CalculatorHeader";
import CalculatorPanel, {
  getClanLabel,
} from "@/components/calculator/CalculatorPanel";
import PetCalculator from "@/components/calculator/PetCalculator";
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
    <main className="min-h-screen bg-[#031111] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <CalculatorHeader
          activeTab="pets"
          username={username}
          onUsernameChange={setUsername}
          onSubmit={() => setPlayerName(username.trim())}
          loading={isFetching || pets.isLoading}
        />

        {(error || pets.error) && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-6 py-4 rounded-xl mb-8">
            {error?.message ??
              "Failed to load pet XP. You can still enter it below."}
          </div>
        )}
        {player && pets.data === null && (
          <div className="bg-amber-500/10 border border-amber-500/20 text-amber-300 px-6 py-4 rounded-xl mb-8">
            {player.username} has no pets in the ranking, so enter the pet XP
            below.
          </div>
        )}

        <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#001a1a] to-[#001212] p-6 mb-8">
          <h2 className="text-base font-semibold text-emerald-400 mb-2">
            About the Pet Calculator
          </h2>
          <p className="text-gray-400 text-sm leading-relaxed">
            See how long a skilling pet needs to reach a level or an amount of
            XP, how long a stack of items will take, and which task gives the
            most XP or gold. Pets work four times slower than an unboosted
            player, and only the upgrades listed below speed them up. Load your
            profile to fill in your pets, or enter the XP yourself. For more
            details, read our{" "}
            <Link
              href="/guides/how-to-use-pet-calculator"
              className="text-emerald-400 hover:text-emerald-300 underline underline-offset-2"
            >
              Pet Calculator guide
            </Link>
            .
          </p>
        </div>

        <CalculatorPanel
          title={player ? `${player.username}'s Pets` : "Pets"}
          subtitle={
            player
              ? getClanLabel(player)
              : "Load your profile or enter the pet XP below"
          }
        >
          {/* The key drops values typed for the previous player */}
          <PetCalculator
            key={player?.username ?? ""}
            player={player}
            petExperiences={petExperiences}
          />
        </CalculatorPanel>
      </div>
    </main>
  );
}
