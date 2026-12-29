"use client";

import { Fragment, useState } from "react";
import { useCalculator } from "./CalculatorContext";
import { GOLD_PER_SECOND, SKILL_TABLES, XP_PER_SECOND } from "./skillTables";
import type { SkillItem } from "@/types/calculator.types";
import { getLevel } from "@/utils/common/calculations/xpCalculations";
import { SKILL_ITEMS_MAP } from "@/utils/gamedata/skill-items";

type SortKey = "level" | "exp" | "gold";

const COMPARE: Record<SortKey, (a: SkillItem, b: SkillItem) => number> = {
  level: (a, b) => a.level - b.level,
  // Items without a timer are compared by their XP
  exp: (a, b) => b.expPerSecond - a.expPerSecond || b.exp - a.exp,
  gold: (a, b) => b.goldPerSecond - a.goldPerSecond,
};

const groupByCategory = (items: SkillItem[]): [string, SkillItem[]][] => {
  const groups = new Map<string, SkillItem[]>();
  items.forEach((item) => {
    const category = item.category ?? "Other";
    groups.set(category, [...(groups.get(category) ?? []), item]);
  });
  return [...groups];
};

export default function SkillItems() {
  const { currentSkill } = useCalculator().state;
  // The key resets the sorting when the skill changes
  return <SkillItemsTable key={currentSkill} />;
}

function SkillItemsTable() {
  const { state, setSelectedItem } = useCalculator();
  const { currentSkill, selectedItem } = state;
  const [sortBy, setSortBy] = useState<SortKey>("level");

  const { title, nameHeader, columns, grouped, prepareItems } =
    SKILL_TABLES[currentSkill];
  const allItems = SKILL_ITEMS_MAP[currentSkill];
  const items = prepareItems ? prepareItems(allItems, state) : allItems;
  const groups: [string, SkillItem[]][] = grouped
    ? groupByCategory(items)
    : [["", items]];
  const currentLevel = getLevel(state.currentExp);

  const toggleItem = (name: string) =>
    setSelectedItem(name === selectedItem ? null : name);

  return (
    <div className="bg-black/70 p-6 rounded-2xl border-2 border-white/10 relative backdrop-blur-md shadow-xl hover:border-teal-500/50 hover:shadow-teal-900/20 transition-all duration-300 group mb-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-500 to-cyan-300 group-hover:text-teal-400 transition-colors flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-teal-500"></span>
          {title}
        </h2>
        <div className="flex items-center space-x-2">
          <label htmlFor="sortBy" className="text-sm text-gray-400">
            Sort by:
          </label>
          <select
            id="sortBy"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="py-1.5 px-3 text-sm rounded-lg bg-black/60 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-teal-500/50"
          >
            <option value="level">Level</option>
            <option value="exp">
              {columns.includes(XP_PER_SECOND) ? "XP per Second" : "XP"}
            </option>
            {columns.includes(GOLD_PER_SECOND) && (
              <option value="gold">Gold per Second</option>
            )}
          </select>
        </div>
      </div>

      <div className="max-h-96 overflow-y-auto pr-2 custom-scrollbar">
        <table className="min-w-full divide-y divide-white/5">
          <thead className="bg-black sticky top-0 z-10">
            <tr>
              {[nameHeader, "Level", ...columns.map((c) => c.header)].map(
                (header) => (
                  <th
                    key={header}
                    scope="col"
                    className="px-3 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider"
                  >
                    {header}
                  </th>
                )
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {groups.map(([category, groupItems]) => (
              <Fragment key={category}>
                {category && (
                  <tr className="bg-white/10">
                    <td
                      colSpan={columns.length + 2}
                      className="px-3 py-2 whitespace-nowrap text-xs font-bold text-emerald-400 uppercase tracking-wider pl-4"
                    >
                      {category}
                    </td>
                  </tr>
                )}
                {[...groupItems].sort(COMPARE[sortBy]).map((item) => {
                  const isUnlocked = currentLevel >= item.level;

                  return (
                    <tr
                      key={item.name}
                      className={`cursor-pointer transition-colors border-l-2 ${
                        isUnlocked ? "hover:bg-white/5" : "opacity-40 grayscale"
                      } ${
                        selectedItem === item.name
                          ? "bg-emerald-500/10 border-emerald-500"
                          : "border-transparent"
                      }`}
                      onClick={() => isUnlocked && toggleItem(item.name)}
                    >
                      <td className="px-3 py-3 whitespace-nowrap text-sm font-medium text-gray-300">
                        {item.name}
                      </td>
                      <td
                        className={`px-3 py-3 whitespace-nowrap text-sm font-mono ${
                          isUnlocked ? "text-emerald-400" : "text-red-400"
                        }`}
                      >
                        {item.level}
                      </td>
                      {columns.map(({ header, value }) => (
                        <td
                          key={header}
                          className="px-3 py-3 whitespace-nowrap text-sm text-gray-300 font-mono"
                        >
                          {value(item)}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
