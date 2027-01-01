"use client";

import { useState } from "react";
import Pic from "@/components/ui/Pic";
import { usePlayerQuery } from "@/hooks/queries/usePlayerQuery";
import { useActiveCharacter } from "@/lib/store/characters";
import type { PvmStats } from "@/types/pvm.types";
import { getKillsForChance } from "@/utils/bosses/dropLuck";
import { formatNumber } from "@/utils/format";
import type { DropSource } from "@/utils/items/dropSources";

const PICTURE_SIZE = 28;
/** Common items drop from dozens of enemies. */
const SHOWN_AT_FIRST = 8;
const LIKELY = [0.5, 0.9];

const KIND_LABELS: Record<DropSource["kind"], string> = {
  enemy: "Enemy",
  boss: "Boss",
  raid: "Raid",
};

const getKills = (stats: PvmStats, { name }: DropSource): number =>
  stats[name.replace(/ /g, "") as keyof PvmStats] ?? 0;

export default function DropSourceTable({ sources }: { sources: DropSource[] }) {
  const [isOpen, setIsOpen] = useState(false);
  const character = useActiveCharacter();
  // The game counts kills only for bosses
  const hasBoss = sources.some(({ kind }) => kind === "boss");
  const { data: player } = usePlayerQuery(
    hasBoss && character ? character : undefined
  );
  const hasRaid = sources.some(({ kind }) => kind === "raid");
  const hasAmounts = sources.some(({ amount }) => amount > 1);
  const shown = isOpen ? sources : sources.slice(0, SHOWN_AT_FIRST);

  return (
    <>
      <div className="ic-scrollx">
        <table className="ic-table ic-flush ic-dense">
          <thead>
            <tr>
              <th scope="col">Source</th>
              <th scope="col" className="r">
                Chance
              </th>
              {hasAmounts && (
                <th scope="col" className="r ic-hide-sm">
                  Average amount
                </th>
              )}
              {LIKELY.map((target) => (
                <th key={target} scope="col" className="r ic-hide-sm">
                  Kills for a {target * 100}% chance
                </th>
              ))}
              {player && (
                <th scope="col" className="r">
                  {player.username}&apos;s kills
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {shown.map((source) => (
              <tr key={`${source.kind}-${source.name}`}>
                <td>
                  <span className="inline-flex items-center gap-3">
                    <Pic src={source.image} size={PICTURE_SIZE} />
                    <span>
                      <span className="ic-strong">{source.name}</span>{" "}
                      <span className="ic-small ic-muted">
                        {KIND_LABELS[source.kind]}
                      </span>
                    </span>
                  </span>
                </td>
                <td className="r">
                  {formatPercent(source.chance)}
                  {source.highRoller && (
                    <span className="ic-small ic-muted block">
                      High Roller {formatPercent(source.highRoller)}
                    </span>
                  )}
                </td>
                {hasAmounts && (
                  <td className="r ic-soft ic-hide-sm">
                    {formatNumber(Math.round(source.amount))}
                  </td>
                )}
                {LIKELY.map((target) => (
                  <td key={target} className="r ic-soft ic-hide-sm">
                    {source.kind === "raid"
                      ? "—"
                      : formatNumber(
                          getKillsForChance(source.chance / 100, target)
                        )}
                  </td>
                ))}
                {player && (
                  <td className="r ic-strong">
                    {source.kind === "boss"
                      ? formatNumber(getKills(player.pvmStats, source))
                      : "—"}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {sources.length > SHOWN_AT_FIRST && (
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen(!isOpen)}
          className="ic-btn ic-btn-sm mt-4"
        >
          {isOpen ? "Show fewer" : `Show all ${sources.length}`}
        </button>
      )}
      <p className="ic-small ic-muted mt-3 max-w-[80ch]">
        Chances are without loot boosts.
        {hasRaid &&
          " Raids have no number of kills, because one clear can give more than one reward."}
      </p>
    </>
  );
}

const formatPercent = (percent: number): string =>
  `${Number(percent.toFixed(3))}%`;
