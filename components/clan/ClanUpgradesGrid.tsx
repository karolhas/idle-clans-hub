"use client";

import Image from "next/image";
import { getClanUpgrades } from "@/utils/clan/clanUpgrades";

interface ClanUpgradesGridProps {
  serializedUpgrades?: string;
  repeatableUpgradeCounts?: Record<string, number> | null;
}

export default function ClanUpgradesGrid({
  serializedUpgrades,
  repeatableUpgradeCounts,
}: ClanUpgradesGridProps) {
  if (!serializedUpgrades) return null;

  const upgrades = getClanUpgrades(serializedUpgrades, repeatableUpgradeCounts);
  const unlockedCount = upgrades.filter(({ tier }) => tier > 0).length;

  return (
    <div className="bg-white/5 p-6 md:p-8 rounded-2xl border-2 border-white/10 backdrop-blur-xl shadow-xl hover:border-teal-500/50 hover:shadow-teal-900/20 transition-all duration-300">
      <div className="flex items-center gap-3 mb-6 border-b border-white/10 pb-4">
        <h3 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-500 to-cyan-300 group-hover:text-teal-400 transition-colors">
          Clan Upgrades
        </h3>
        <span className="text-xs font-mono text-gray-200 bg-emerald-900 px-2 py-1 rounded">
          {unlockedCount}/{upgrades.length} Unlocked
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {upgrades.map(({ id, name, image, tier, maxTier }) => {
          const isUnlocked = tier > 0;

          return (
            <div
              key={id}
              className={`
                relative p-4 rounded-xl border flex flex-col items-center text-center transition-all duration-300 group
                ${
                  isUnlocked
                    ? "bg-gradient-to-br from-emerald-900/20 to-teal-900/20 border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.1)] hover:shadow-[0_0_20px_rgba(16,185,129,0.2)] hover:border-emerald-500/50"
                    : "bg-white/5 border-white/5 opacity-60 grayscale hover:opacity-80 hover:grayscale-0"
                }
              `}
            >
              {isUnlocked && (
                <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_5px_#10b981]"></div>
              )}

              <div className="relative w-12 h-12 mb-3 transform group-hover:scale-110 transition-transform">
                <Image
                  src={`/gameimages/clan_upgrade_${image}.png`}
                  alt={name}
                  fill
                  sizes="48px"
                  className="object-contain"
                />
              </div>
              <p
                className={`font-semibold text-xs leading-tight ${
                  isUnlocked ? "text-gray-100" : "text-gray-500"
                }`}
              >
                {name}
              </p>
              {maxTier && (
                <p className="mt-1 text-xs text-emerald-400">
                  Tier {tier}/{maxTier}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
