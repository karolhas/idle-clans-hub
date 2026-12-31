"use client";

import { Fragment, useState } from "react";
import Select from "@/components/ui/Select";
import type { SkillItem } from "@/types/calculator.types";
import { getLevel } from "@/utils/common/calculations/xpCalculations";
import { SKILL_ITEMS_MAP } from "@/utils/gamedata/skill-items";
import { useCalculator } from "./CalculatorContext";
import { GOLD_PER_SECOND, SKILL_TABLES, XP_PER_SECOND } from "./skillTables";

/** Name and level, before the columns of the skill. */
const FIXED_COLUMNS = 2;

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

  const sortOptions: { value: SortKey; label: string }[] = [
    { value: "level", label: "By level" },
    {
      value: "exp",
      label: columns.includes(XP_PER_SECOND) ? "By XP per second" : "By XP",
    },
    ...(columns.includes(GOLD_PER_SECOND)
      ? [{ value: "gold" as const, label: "By gold per second" }]
      : []),
  ];

  return (
    <section className="ic-panel ic-panel-table">
      <div className="ic-panel-head flex-wrap px-6">
        <h2 className="ic-h2">{title}</h2>
        <Select
          id="sortBy"
          label="Sort by"
          isLabelHidden
          value={sortBy}
          onChange={setSortBy}
          options={sortOptions}
          className="w-[210px]"
        />
      </div>

      <div className="ic-tablebox">
        <table className="ic-table ic-pick ic-dense">
          <thead>
            <tr>
              <th scope="col">{nameHeader}</th>
              <th scope="col" className="r">
                Level
              </th>
              {columns.map(({ header }) => (
                <th key={header} scope="col" className="r">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {groups.map(([category, groupItems]) => (
              <Fragment key={category}>
                {category && (
                  <tr className="ic-groupname">
                    <th
                      colSpan={columns.length + FIXED_COLUMNS}
                      scope="rowgroup"
                    >
                      {category}
                    </th>
                  </tr>
                )}
                {[...groupItems].sort(COMPARE[sortBy]).map((item) => {
                  const isUnlocked = currentLevel >= item.level;
                  const isSelected = selectedItem === item.name;

                  return (
                    <tr
                      key={item.name}
                      data-on={isSelected}
                      data-locked={!isUnlocked}
                      onClick={() => isUnlocked && toggleItem(item.name)}
                    >
                      <th scope="row">
                        <button
                          type="button"
                          disabled={!isUnlocked}
                          aria-pressed={isSelected}
                          className="font-semibold"
                        >
                          {item.name}
                        </button>
                      </th>
                      <td className="r">{item.level}</td>
                      {columns.map(({ header, value }) => (
                        <td key={header} className="r ic-soft">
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
      <p className="ic-panel-foot ic-small ic-muted">
        Pick one to see the results below. Grey ones need a higher level.
      </p>
    </section>
  );
}
