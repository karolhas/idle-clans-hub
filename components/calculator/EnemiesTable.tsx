"use client";

import { memo, useState, type ReactNode } from "react";
import Pic from "@/components/ui/Pic";
import SortButton from "@/components/ui/SortButton";
import type { Enemy } from "@/types/combat.types";
import type { CombatResult, DamageType } from "@/utils/calculator/combatCalculator";
import { formatGold, formatNumber } from "@/utils/calculator/format";

const PICTURE_SIZE = 32;

export interface EnemyRow {
  enemy: Enemy;
  result: CombatResult;
  /** Of the weapon used here. */
  type: DamageType;
  /** Set when the best loadout is used for each enemy. */
  loadoutName?: string;
  /** XP per hour of the trained skill, or all combat XP without a goal. */
  goalXpPerHour: number;
  /** The player's exterminating level is high enough. */
  unlocked: boolean;
}

export type EnemySort = "xp" | "gold" | "kills" | "exterminating";

export const COMPARE_ENEMIES: Record<
  EnemySort,
  (a: EnemyRow, b: EnemyRow) => number
> = {
  xp: (a, b) => b.goalXpPerHour - a.goalXpPerHour,
  gold: (a, b) => b.result.goldPerHour - a.result.goldPerHour,
  kills: (a, b) => b.result.killsPerHour - a.result.killsPerHour,
  exterminating: (a, b) =>
    b.result.exterminatingXpPerHour - a.result.exterminatingXpPerHour,
};

// Not on the wiki, where the other pictures come from
const WITHOUT_ICON = new Set(["otherworldly_executioner"]);

export function EnemyIcon({ enemy, size }: { enemy: Enemy; size: number }) {
  if (WITHOUT_ICON.has(enemy.key)) {
    return <span className="flex-none" style={{ width: size, height: size }} />;
  }
  return (
    <Pic
      src={`/gameimages/${enemy.key}.png`}
      size={size}
      className="flex-none object-contain"
    />
  );
}

interface EnemiesTableProps {
  rows: EnemyRow[];
  selectedId: number | undefined;
  onSelect: (id: number) => void;
  onAssignment: boolean;
  /** Such as "Strength XP". */
  xpLabel: string;
  showsLoadouts: boolean;
  /** Shown under the table. */
  footer: ReactNode;
}

function EnemiesTable({
  rows,
  selectedId,
  onSelect,
  onAssignment,
  xpLabel,
  showsLoadouts,
  footer,
}: EnemiesTableProps) {
  const [chosenSort, setSortBy] = useState<EnemySort>("xp");
  // The column is only there during assignments
  const sortBy =
    chosenSort === "exterminating" && !onAssignment ? "xp" : chosenSort;

  const sorted = [...rows].sort(
    (a, b) =>
      Number(b.unlocked) - Number(a.unlocked) || COMPARE_ENEMIES[sortBy](a, b)
  );
  const columns: { key?: EnemySort; label: string }[] = [
    { key: "xp", label: `${xpLabel} per hour` },
    ...(onAssignment
      ? [{ key: "exterminating" as const, label: "Exterminating XP" }]
      : []),
    { key: "gold", label: "Gold per hour" },
    { key: "kills", label: "Kills per hour" },
    { label: "Hit chance" },
    { label: "Damage taken" },
  ];

  return (
    <section aria-label="Enemies" className="ic-panel ic-panel-table">
      <div className="ic-tablebox">
        <table className="ic-table ic-pick">
          <thead>
            <tr>
              <th scope="col">Enemy</th>
              {showsLoadouts && <th scope="col">Loadout</th>}
              {columns.map(({ key, label }) => (
                <th
                  key={label}
                  scope="col"
                  aria-sort={
                    key && key === sortBy ? ("descending" as const) : undefined
                  }
                  className="r"
                >
                  {key ? (
                    <SortButton
                      direction={key === sortBy ? "desc" : null}
                      onClick={() => setSortBy(key)}
                    >
                      {label}
                    </SortButton>
                  ) : (
                    label
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map(({ enemy, result, unlocked, goalXpPerHour, loadoutName }) => (
              <tr
                key={enemy.id}
                data-on={enemy.id === selectedId}
                data-locked={!unlocked}
                onClick={() => onSelect(enemy.id)}
              >
                <th scope="row">
                  <button
                    type="button"
                    aria-pressed={enemy.id === selectedId}
                    className="ic-item text-left"
                  >
                    <EnemyIcon enemy={enemy} size={PICTURE_SIZE} />
                    <span>
                      <span className="block leading-5">{enemy.name}</span>
                      <span className="ic-cap ic-muted font-normal">
                        {unlocked
                          ? enemy.area
                          : `Needs Exterminating ${enemy.exterminatingLevel}`}
                      </span>
                    </span>
                  </button>
                </th>
                {showsLoadouts && <td>{loadoutName}</td>}
                <td className="r ic-strong">{formatNumber(goalXpPerHour)}</td>
                {onAssignment && (
                  <td className="r">
                    {formatNumber(result.exterminatingXpPerHour)}
                  </td>
                )}
                <td className={`r ${result.goldPerHour < 0 ? "text-loss" : ""}`}>
                  {formatGold(result.goldPerHour)}
                </td>
                <td className="r">{result.killsPerHour.toFixed(1)}</td>
                <td className="r">{(result.hitChance * 100).toFixed(1)}%</td>
                <td className={`r ${result.deadly ? "text-loss" : ""}`}>
                  {formatNumber(result.damageTakenPerHour)}
                  {result.deadly && (
                    <span className="ic-cap block">Can kill you</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="ic-panel-foot">{footer}</div>
    </section>
  );
}

/** Skips rendering while only the inputs above the table change. */
export default memo(EnemiesTable);
