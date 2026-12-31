"use client";

import { useState } from "react";
import CalculatorHeader from "@/components/calculator/CalculatorHeader";
import CombatCalculator from "@/components/calculator/CombatCalculator";
import { useClanQuery } from "@/hooks/queries/useClanQuery";
import { usePlayerQuery } from "@/hooks/queries/usePlayerQuery";
import { useSavedUsername } from "@/hooks/useSavedUsername";

export default function CombatCalculatorPage() {
  const [playerName, setPlayerName] = useState("");
  const [username, setUsername] = useSavedUsername(setPlayerName);

  const { data: player, isFetching, error } = usePlayerQuery(
    playerName || undefined
  );
  const clan = useClanQuery(player?.guildName ?? undefined);

  return (
    <main className="min-h-screen bg-[#031111] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <CalculatorHeader
          activeTab="combat"
          username={username}
          onUsernameChange={setUsername}
          onSubmit={() => setPlayerName(username.trim())}
          loading={isFetching || clan.isLoading}
        />

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-6 py-4 rounded-xl mb-8">
            {error.message}
          </div>
        )}
        {clan.error && (
          <div className="bg-amber-500/10 border border-amber-500/20 text-amber-300 px-6 py-4 rounded-xl mb-8">
            Failed to load the clan, so tick its upgrades yourself.
          </div>
        )}

        <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#001a1a] to-[#001212] p-6 mb-8">
          <h2 className="text-base font-semibold text-emerald-400 mb-2">
            About the Combat Calculator
          </h2>
          <p className="text-gray-400 text-sm leading-relaxed">
            See which enemy gives your gear the most XP or gold per hour. Load
            your profile to fill in what you wear, your levels, enchantments, and
            upgrades, then swap any item to see what changes. Results are
            averages for fighting alone. Kronos, clan bosses, and invocation
            rituals are not included, because their fights work differently.
          </p>
        </div>

        {/* The key drops values typed for the previous player */}
        <CombatCalculator
          key={player?.username ?? ""}
          player={player}
          clan={clan.data}
        />
      </div>
    </main>
  );
}
