"use client";

import { useState } from "react";
import SortButton from "@/components/ui/SortButton";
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
  const columns: { key?: SortKey; label: string }[] = [
    { key: "level", label: "Level" },
    { key: "xp", label: "XP per hour" },
    { key: "gold", label: "Gold per hour" },
    ...(showSuccess ? [{ label: "Success" }] : []),
    { label: "One task" },
    { label: "Your goal" },
  ];
  // Levels are read from the lowest one, the rest from the best
  const getDirection = (key: SortKey) =>
    key !== sortBy ? null : key === "level" ? "asc" : "desc";

  return (
    <section aria-label="Pet tasks" className="ic-panel ic-panel-table">
      <div className="ic-tablebox">
        <table className="ic-table ic-pick ic-dense">
          <thead>
            <tr>
              <th scope="col">Task</th>
              {columns.map(({ key, label }) => {
                const direction = key ? getDirection(key) : null;
                return (
                  <th
                    key={label}
                    scope="col"
                    aria-sort={
                      direction ? (`${direction}ending` as const) : undefined
                    }
                    className="r"
                  >
                    {key ? (
                      <SortButton
                        direction={direction}
                        onClick={() => setSortBy(key)}
                      >
                        {label}
                      </SortButton>
                    ) : (
                      label
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {sorted.map(({ task, rates, unlocked, secondsToGoal }) => (
              <tr
                key={task.key}
                data-on={task.key === selectedKey}
                data-locked={!unlocked}
                onClick={() => unlocked && onSelect(task.key)}
              >
                <th scope="row">
                  <button
                    type="button"
                    disabled={!unlocked}
                    aria-pressed={task.key === selectedKey}
                    className="font-semibold"
                  >
                    {task.name}
                  </button>
                </th>
                <td className="r">{task.level}</td>
                <td className="r ic-strong">{formatNumber(rates.xpPerHour)}</td>
                <td className={`r ${rates.goldPerHour < 0 ? "text-loss" : ""}`}>
                  {formatGold(rates.goldPerHour)}
                </td>
                {showSuccess && (
                  <td className="r">{(rates.successChance ?? 0).toFixed(1)}%</td>
                )}
                <td className="r ic-soft">{formatTime(rates.secondsPerTask)}</td>
                <td className="r ic-soft">
                  {secondsToGoal > 0 ? formatTime(secondsToGoal) : "Done"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="ic-panel-foot ic-small ic-muted">
        Gold is the value of the loot minus the items used.
        {usesMarket &&
          " Rare items may sell only a few times a day, so check the demand first."}
        {showSuccess &&
          " The success chance comes from the levels of your other pets. Failed plunders still give XP."}
      </p>
    </section>
  );
}
