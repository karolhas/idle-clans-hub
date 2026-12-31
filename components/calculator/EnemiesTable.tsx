"use client";

import { useState } from "react";
import Image from "next/image";
import type { Enemy } from "@/types/combat.types";
import { formatGold, formatNumber } from "@/utils/calculator/format";
import type { CombatResult } from "@/utils/calculator/combatCalculator";

export interface EnemyRow {
  enemy: Enemy;
  result: CombatResult;
  /** The player's exterminating level is high enough. */
  unlocked: boolean;
}

export type EnemySort = "xp" | "gold" | "kills" | "exterminating";

export const COMPARE_ENEMIES: Record<
  EnemySort,
  (a: EnemyRow, b: EnemyRow) => number
> = {
  xp: (a, b) => b.result.xpPerHour - a.result.xpPerHour,
  gold: (a, b) => b.result.goldPerHour - a.result.goldPerHour,
  kills: (a, b) => b.result.killsPerHour - a.result.killsPerHour,
  exterminating: (a, b) =>
    b.result.exterminatingXpPerHour - a.result.exterminatingXpPerHour,
};

// Not on the wiki, where the other pictures come from
const WITHOUT_ICON = new Set(["otherworldly_executioner"]);

export function EnemyIcon({ enemy, size }: { enemy: Enemy; size: number }) {
  if (WITHOUT_ICON.has(enemy.key)) {
    return <span className="shrink-0" style={{ width: size, height: size }} />;
  }
  return (
    <Image
      src={`/gameimages/${enemy.key}.png`}
      alt=""
      width={size}
      height={size}
      className="object-contain shrink-0"
      style={{ width: size, height: size }}
      unoptimized
    />
  );
}

interface EnemiesTableProps {
  rows: EnemyRow[];
  selectedId: number | undefined;
  onSelect: (id: number) => void;
  onAssignment: boolean;
}

export default function EnemiesTable({
  rows,
  selectedId,
  onSelect,
  onAssignment,
}: EnemiesTableProps) {
  const [chosenSort, setSortBy] = useState<EnemySort>("xp");
  // The column is only there during assignments
  const sortBy =
    chosenSort === "exterminating" && !onAssignment ? "xp" : chosenSort;

  const sorted = [...rows].sort(
    (a, b) =>
      Number(b.unlocked) - Number(a.unlocked) || COMPARE_ENEMIES[sortBy](a, b)
  );
  const headers = [
    "Enemy",
    "XP/h",
    ...(onAssignment ? ["Ext. XP/h"] : []),
    "Gold/h",
    "Kills/h",
    "Hit",
    "Dmg taken/h",
  ];

  return (
    <>
      <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-4 gap-4">
        <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-500 to-cyan-300 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-teal-500" />
          Enemies
        </h2>
        <label className="flex items-center gap-2 text-sm text-gray-400">
          Sort by:
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as EnemySort)}
            className="py-1.5 px-3 text-sm rounded-lg bg-black/30 [&_option]:bg-black border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-teal-500/50"
          >
            <option value="xp">XP per hour</option>
            {onAssignment && (
              <option value="exterminating">Exterminating XP per hour</option>
            )}
            <option value="gold">Gold per hour</option>
            <option value="kills">Kills per hour</option>
          </select>
        </label>
      </div>

      <div className="max-h-[40rem] overflow-auto custom-scrollbar">
        <table className="min-w-full whitespace-nowrap text-sm">
          <thead className="bg-[#0b1413] sticky top-0 z-10">
            <tr>
              {headers.map((header, index) => (
                <th
                  key={header}
                  scope="col"
                  className={`px-3 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider ${
                    index === 0 ? "text-left" : "text-right"
                  }`}
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-right text-gray-300 font-mono">
            {sorted.map(({ enemy, result, unlocked }) => (
              <tr
                key={enemy.id}
                onClick={() => onSelect(enemy.id)}
                className={`border-l-2 cursor-pointer transition-colors hover:bg-white/5 ${
                  unlocked ? "" : "opacity-40"
                } ${
                  enemy.id === selectedId
                    ? "bg-emerald-500/10 border-emerald-500"
                    : "border-transparent"
                }`}
              >
                <td className="px-3 py-2 text-left font-sans">
                  <button
                    type="button"
                    aria-pressed={enemy.id === selectedId}
                    className="flex items-center gap-3 text-left"
                  >
                    <EnemyIcon enemy={enemy} size={32} />
                    <span>
                      <span className="block font-medium">{enemy.name}</span>
                      <span className="block text-xs text-gray-500">
                        {unlocked
                          ? enemy.area
                          : `Exterminating ${enemy.exterminatingLevel}`}
                      </span>
                    </span>
                  </button>
                </td>
                <td className="px-3 py-2">{formatNumber(result.xpPerHour)}</td>
                {onAssignment && (
                  <td className="px-3 py-2">
                    {formatNumber(result.exterminatingXpPerHour)}
                  </td>
                )}
                <td
                  className={`px-3 py-2 ${
                    result.goldPerHour < 0 ? "text-red-400" : ""
                  }`}
                >
                  {formatGold(result.goldPerHour)}
                </td>
                <td className="px-3 py-2">{result.killsPerHour.toFixed(1)}</td>
                <td className="px-3 py-2">
                  {(result.hitChance * 100).toFixed(1)}%
                </td>
                <td
                  className={`px-3 py-2 ${result.deadly ? "text-red-400" : ""}`}
                >
                  {formatNumber(result.damageTakenPerHour)}
                  {result.deadly && (
                    <span className="block text-xs font-sans">Can kill you</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
