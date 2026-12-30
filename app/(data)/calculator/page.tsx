"use client";

import { useState } from "react";
import Link from "next/link";
import { FaCalculator } from "react-icons/fa";
import { fetchPlayerProfile, fetchClanByName } from "@/lib/api/apiService";
import { parseClanSkills } from "@/utils/parseClanSkills";
import { Player } from "@/types/player.types";
import type { PlayerClan } from "@/types/player.types";
import Calculator from "@/components/calculator/Calculator";
import CalculatorHeader from "@/components/calculator/CalculatorHeader";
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
        "Failed to fetch player profile. Please check the username and try again."
      );
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const [username, setUsername] = useSavedUsername(fetchProfile);

  return (
    <main className="min-h-screen bg-[#031111] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <CalculatorHeader
          activeTab="xp"
          username={username}
          onUsernameChange={setUsername}
          onSubmit={() => fetchProfile(username)}
          loading={loading}
        />

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-6 py-4 rounded-xl mb-8 backdrop-blur-sm">
            {error}
          </div>
        )}

        {/* About section */}
        <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#001a1a] to-[#001212] p-6 mb-8">
          <h2 className="text-base font-semibold text-emerald-400 mb-2">About the XP Calculator</h2>
          <p className="text-gray-400 text-sm leading-relaxed">
            The XP Calculator helps you plan your skill progression in Idle Clans. Enter your username to load your current skill levels from the game, then select any skill to see exactly how many actions and resources you need to reach your target level. Calculations account for your current XP so results are always accurate to where you are right now. For tips on using this tool effectively, read our{' '}
            <Link href="/guides/how-to-use-xp-calculator" className="text-emerald-400 hover:text-emerald-300 underline underline-offset-2">
              XP Calculator guide
            </Link>.
          </p>
        </div>

        {playerData ? (
          <div className="bg-white/5 border border-white/10 p-6 md:p-8 rounded-2xl shadow-2xl backdrop-blur-xl">
            <div className="flex flex-col sm:flex-row items-start justify-between mb-8 gap-4 border-b border-white/5 pb-6">
              <div>
                <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-500 to-cyan-300 group-hover:text-teal-400 transition-colors">
                  {playerData.username}&apos;s Calculator
                </h2>
                <p className="text-gray-400">
                  {playerData.guildName
                    ? `Clan: ${playerData.guildName}`
                    : "No Clan"}
                </p>
              </div>
            </div>

            <Calculator playerData={playerData} />
          </div>
        ) : (
          <div className="bg-white/5 border border-white/10 p-12 rounded-2xl shadow-xl text-center backdrop-blur-xl">
            <div className="w-16 h-16 bg-black/30 rounded-full flex items-center justify-center mx-auto mb-6">
              <FaCalculator className="w-8 h-8 text-emerald-500" />
            </div>
            <h3 className="text-xl font-bold text-emerald-500 mb-4">
              Ready to Calculate
            </h3>
            <p className="text-gray-400 max-w-md mx-auto">
              Enter your Idle Clans username above to load your profile data.
              The calculator will use your profile data to provide accurate XP
              calculations.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
