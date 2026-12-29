"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { FaCalculator, FaSearch, FaTimes } from "react-icons/fa";
import { fetchPlayerProfile, fetchClanByName } from "@/lib/api/apiService";
import { parseClanSkills } from "@/utils/parseClanSkills";
import { Player } from "@/types/player.types";
import type { PlayerClan } from "@/types/player.types";
import Calculator from "@/components/calculator/Calculator";
import { useQueryClient } from "@tanstack/react-query";

const USERNAME_KEY = "idleclans_calculator_username";
const USERNAME_MAX_AGE = 5 * 60 * 1000;

function readSavedUsername(): string | null {
  try {
    const saved = JSON.parse(localStorage.getItem(USERNAME_KEY) ?? "null");
    if (
      typeof saved?.value === "string" &&
      Date.now() - saved.timestamp < USERNAME_MAX_AGE
    ) {
      return saved.value;
    }
  } catch {
    // broken data is removed below
  }
  localStorage.removeItem(USERNAME_KEY);
  return null;
}

export default function CalculatorPage() {
  const [username, setUsername] = useState("");
  const [playerData, setPlayerData] = useState<Player | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const debounceTimeout = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (username) {
      if (debounceTimeout.current) {
        clearTimeout(debounceTimeout.current);
      }
      debounceTimeout.current = setTimeout(() => {
        localStorage.setItem(
          USERNAME_KEY,
          JSON.stringify({ value: username, timestamp: Date.now() })
        );
      }, 500);
    }
    return () => {
      if (debounceTimeout.current) {
        clearTimeout(debounceTimeout.current);
      }
    };
  }, [username]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetchProfile(username);
  };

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

  useEffect(() => {
    const savedName = readSavedUsername();
    if (!savedName) return;
    // Saved data can only be read in the browser, after the first render
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUsername(savedName);
    fetchProfile(savedName);
  }, []);

  return (
    <main className="min-h-screen bg-[#031111] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Search Card */}
        <div className="w-full mx-auto relative overflow-hidden rounded-2xl border-2 border-emerald-700/30 bg-gradient-to-br from-[#001515] to-[#001212] p-4 md:p-8 shadow-[0_0_40px_rgba(16,185,129,0.1)] mb-8">
          {/* Background Glow Effects */}
          <div className="absolute top-0 right-0 -mt-20 -mr-20 w-80 h-80 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-80 h-80 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col gap-6">
            {/* Header / Title area replacing Tabs */}
            <div className="flex items-center justify-center p-4 rounded-2xl bg-black/20 border-2 border-white/5 backdrop-blur-md">
              <h1 className="text-2xl font-bold text-emerald-400 flex items-center gap-3">
                <FaCalculator className="w-6 h-6" />
                XP Calculator
              </h1>
            </div>

            <div className="flex flex-col gap-4">
              {/* Search Form */}
              <div className="relative group">
                <div className="absolute -inset-1 bg-emerald-500/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <form onSubmit={handleSubmit} className="relative">
                  <div className="relative">
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Enter player name..."
                      className="w-full pl-12 pr-32 py-3 bg-[#0a1f1f]/80 border-2 border-white/10 rounded-xl text-base text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all duration-300 backdrop-blur-xl shadow-inner"
                      disabled={loading}
                    />
                    <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 group-focus-within:text-emerald-400 transition-colors duration-300">
                      <FaSearch className="w-5 h-5" />
                    </div>

                    {username && (
                      <button
                        type="button"
                        onClick={() => setUsername("")}
                        className="absolute right-36 top-1/2 transform -translate-y-1/2 p-2 text-gray-500 hover:text-red-400 transition-colors"
                      >
                        <FaTimes />
                      </button>
                    )}

                    <button
                      type="submit"
                      disabled={loading || !username.trim()}
                      className={`absolute right-2 top-1/2 transform -translate-y-1/2 px-6 py-2.5 rounded-xl font-semibold text-sm transition-all duration-300 ${
                        loading || !username.trim()
                          ? "bg-white/5 text-gray-500 cursor-not-allowed"
                          : "bg-emerald-600 text-white hover:bg-emerald-500 shadow-lg shadow-emerald-900/20 hover:scale-105"
                      }`}
                    >
                      {loading ? (
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        "Load Profile"
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>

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
