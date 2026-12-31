"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import CalculatorHeader from "@/components/calculator/CalculatorHeader";
import CalculatorPanel, {
  getClanLabel,
} from "@/components/calculator/CalculatorPanel";
import MoneyMakers from "@/components/calculator/MoneyMakers";
import { useClanQuery } from "@/hooks/queries/useClanQuery";
import { usePlayerQuery } from "@/hooks/queries/usePlayerQuery";
import { useSavedUsername } from "@/hooks/useSavedUsername";
import type { Player, PlayerClan } from "@/types/player.types";

export default function MoneyMakersPage() {
  const [playerName, setPlayerName] = useState("");
  const [username, setUsername] = useSavedUsername(setPlayerName);

  const { data: profile, isFetching, error } = usePlayerQuery(
    playerName || undefined
  );
  const clan = useClanQuery(profile?.guildName ?? undefined);

  const player = useMemo<Player | undefined>(
    () =>
      profile && {
        ...profile,
        clan: (clan.data as unknown as PlayerClan) ?? {},
      },
    [profile, clan.data]
  );

  return (
    <main className="min-h-screen bg-[#031111] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <CalculatorHeader
          activeTab="money"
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
            Failed to load your clan, so clan bonuses are not counted.
          </div>
        )}

        <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#001a1a] to-[#001212] p-6 mb-8">
          <h2 className="text-base font-semibold text-emerald-400 mb-2">
            About Money Makers
          </h2>
          <p className="text-gray-400 text-sm leading-relaxed">
            See which skilling task earns the most gold per hour right now. Gold
            is what you get for the loot minus the materials, at the 24-hour
            average market price and after the 1% market tax. Load your profile
            to count your levels, enchantments, upgrades, and clan bonuses. For
            more details, read our{" "}
            <Link
              href="/guides/how-to-use-money-makers"
              className="text-emerald-400 hover:text-emerald-300 underline underline-offset-2"
            >
              Money Makers guide
            </Link>
            .
          </p>
        </div>

        <CalculatorPanel
          title={player ? `${player.username}'s Money Makers` : "Money Makers"}
          subtitle={
            player
              ? getClanLabel(player)
              : "Load your profile to count your levels and boosts"
          }
        >
          {/* The key applies the game mode of the new player */}
          <MoneyMakers key={player?.username ?? ""} player={player} />
        </CalculatorPanel>
      </div>
    </main>
  );
}
