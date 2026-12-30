"use client";

import { useState } from "react";
import type { PetTask } from "@/types/pet.types";
import { formatGold, formatNumber, formatTime } from "@/utils/calculator/format";
import type { PetTaskRates } from "@/utils/calculator/petCalculator";

export interface PetTaskRow {
  task: PetTask;
  rates: PetTaskRates;
  /** The pet's level is high enough. */
  unlocked: boolean;
  secondsToGoal: number;
}

type SortKey = "xp" | "gold" | "level";

const COMPARE: Record<SortKey, (a: PetTaskRow, b: PetTaskRow) => number> = {
  xp: (a, b) => b.rates.xpPerHour - a.rates.xpPerHour,
  gold: (a, b) => b.rates.goldPerHour - a.rates.goldPerHour,
  level: (a, b) => a.task.level - b.task.level,
};

interface PetTasksTableProps {
  rows: PetTaskRow[];
  selectedKey: string;
  onSelect: (key: string) => void;
  usesMarket: boolean;
}

export default function PetTasksTable({
  rows,
  selectedKey,
  onSelect,
  usesMarket,
}: PetTasksTableProps) {
  const [sortBy, setSortBy] = useState<SortKey>("xp");
  const showSuccess = rows.some(({ rates }) => rates.successChance !== null);

  const sorted = [...rows].sort(
    (a, b) => Number(b.unlocked) - Number(a.unlocked) || COMPARE[sortBy](a, b)
  );
  const headers = [
    "Task",
    "Level",
    "XP/h",
    "Gold/h",
    ...(showSuccess ? ["Success"] : []),
    "Time/task",
    "Time to goal",
  ];

  return (
    <>
      <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-4 gap-4">
        <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-500 to-cyan-300">
          Pet Tasks
        </h2>
        <label className="flex items-center gap-2 text-sm text-gray-400">
          Sort by:
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="py-1.5 px-3 text-sm rounded-lg bg-black border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-teal-500/50"
          >
            <option value="xp">XP per hour</option>
            <option value="gold">Gold per hour</option>
            <option value="level">Level</option>
          </select>
        </label>
      </div>

      <div className="max-h-[34rem] overflow-auto custom-scrollbar">
        <table className="min-w-full whitespace-nowrap text-sm">
          <thead className="bg-black sticky top-0 z-10">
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
            {sorted.map(({ task, rates, unlocked, secondsToGoal }) => (
              <tr
                key={task.key}
                onClick={() => unlocked && onSelect(task.key)}
                className={`border-l-2 transition-colors ${
                  unlocked ? "cursor-pointer hover:bg-white/5" : "opacity-40"
                } ${
                  task.key === selectedKey
                    ? "bg-emerald-500/10 border-emerald-500"
                    : "border-transparent"
                }`}
              >
                <td className="px-3 py-3 text-left font-sans font-medium">
                  <button
                    type="button"
                    disabled={!unlocked}
                    aria-pressed={task.key === selectedKey}
                  >
                    {task.name}
                  </button>
                </td>
                <td
                  className={`px-3 py-3 ${
                    unlocked ? "text-emerald-400" : "text-red-400"
                  }`}
                >
                  {task.level}
                </td>
                <td className="px-3 py-3">{formatNumber(rates.xpPerHour)}</td>
                <td
                  className={`px-3 py-3 ${
                    rates.goldPerHour < 0 ? "text-red-400" : ""
                  }`}
                >
                  {formatGold(rates.goldPerHour)}
                </td>
                {showSuccess && (
                  <td className="px-3 py-3">
                    {(rates.successChance ?? 0).toFixed(1)}%
                  </td>
                )}
                <td className="px-3 py-3">{formatTime(rates.secondsPerTask)}</td>
                <td className="px-3 py-3">
                  {secondsToGoal > 0 ? formatTime(secondsToGoal) : "Done"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-xs text-gray-500">
        Gold is the value of the loot minus the items used.
        {usesMarket &&
          " Rare items may sell only a few times a day, so check the demand first."}
        {showSuccess &&
          " The success chance comes from the levels of your other pets. Failed plunders still give XP."}
      </p>
    </>
  );
}
