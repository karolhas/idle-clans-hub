"use client";

import { useState } from "react";
import { TbChevronDown, TbPackage } from "react-icons/tb";
import Pic from "@/components/ui/Pic";
import type { Drop } from "@/utils/bosses/bossData";
import { getDropImagePath, groupDrops } from "@/utils/bosses/drops";
import type { Tier } from "@/utils/player/prestige";

const PICTURE_SIZE = 32;

/** The rarer the drop, the higher its colour; the first match wins. */
const RARITY: { maxPercent: number; tier: Tier }[] = [
  { maxPercent: 0.25, tier: "red" },
  { maxPercent: 1, tier: "orange" },
  { maxPercent: 3, tier: "purple" },
  { maxPercent: 10, tier: "blue" },
];

const getDropTier = (chance: string): Tier => {
  const percent = parseFloat(chance);
  return (
    RARITY.find(({ maxPercent }) => percent <= maxPercent)?.tier ?? "green"
  );
};

interface DropListProps {
  /** Name of the boss or raid in its data file. */
  source: string;
  drops: Drop[];
}

export default function DropList({ source, drops }: DropListProps) {
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const { shown, collapsed } = groupDrops(source, drops);

  return (
    <section>
      <h3 className="ic-h3 mb-1">Drops ({drops.length})</h3>
      <DropRows drops={shown} />

      {Object.entries(collapsed).map(([group, groupDrops]) => {
        const isOpen = openGroup === group;

        return (
          <div key={group} className="mt-3">
            <button
              type="button"
              onClick={() => setOpenGroup(isOpen ? null : group)}
              aria-expanded={isOpen}
              className="ic-btn w-full"
            >
              {isOpen ? "Hide" : "Show"} {group.toLowerCase()} (
              {groupDrops.length})
              <TbChevronDown
                size={18}
                className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
              />
            </button>
            {isOpen && <DropRows drops={groupDrops} />}
          </div>
        );
      })}
    </section>
  );
}

function DropRows({ drops }: { drops: Drop[] }) {
  return (
    <ul>
      {drops.map((drop, index) => (
        <li key={`${drop.item}-${index}`} className="ic-row">
          <DropImage item={drop.item} />
          <span className="min-w-0">
            <span className="ic-strong block leading-5">{drop.item}</span>
            {drop.quantity && (
              <span className="ic-small ic-muted">× {drop.quantity}</span>
            )}
          </span>
          <DropChance chance={drop.chance} />
        </li>
      ))}
    </ul>
  );
}

function DropImage({ item }: { item: string }) {
  const [isMissing, setIsMissing] = useState(false);

  if (isMissing) return <TbPackage size={PICTURE_SIZE} className="ic-muted" />;
  return (
    <Pic
      src={getDropImagePath(item)}
      size={PICTURE_SIZE}
      onError={() => setIsMissing(true)}
    />
  );
}

function DropChance({ chance }: { chance: string }) {
  // Bloodmoon Massacre: "0.02% (Default) / 0.1% (High Roller)"
  const rolls = chance.match(
    /(.+?)\s*\(Default\)\s*\/\s*(.+?)\s*\(High Roller\)/
  );
  const [usual, highRoll] = rolls ? [rolls[1], rolls[2]] : [chance, null];

  return (
    <span data-tier={getDropTier(usual)} className="text-right">
      <span className="ic-t ic-num font-semibold">{usual}</span>
      {highRoll && (
        <span className="ic-small ic-soft block">High Roller {highRoll}</span>
      )}
    </span>
  );
}
