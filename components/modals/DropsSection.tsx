"use client";

import Image from "next/image";
import { useState } from "react";
import { FaChevronDown, FaCoins } from "react-icons/fa";
import type { Drop } from "@/utils/bosses/bossData";
import { getDropImagePath, groupDrops } from "@/utils/bosses/drops";
import { Section } from "./EncyclopediaWindow";

interface DropsSectionProps {
  /** Name of the boss or raid in its data file. */
  source: string;
  drops: Drop[];
}

export function DropsSection({ source, drops }: DropsSectionProps) {
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const { shown, collapsed } = groupDrops(source, drops);

  return (
    <Section icon={FaCoins} title={`Drops (${drops.length})`}>
      <DropRows drops={shown} />

      {Object.entries(collapsed).map(([group, groupDrops]) => {
        const isOpen = openGroup === group;

        return (
          <div key={group} className="mt-2">
            <button
              onClick={() => setOpenGroup(isOpen ? null : group)}
              aria-expanded={isOpen}
              className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-slate-700/40 hover:bg-slate-700/60 rounded-lg border border-slate-600/30 transition-colors"
            >
              <FaChevronDown
                className={`w-4 h-4 text-teal-400 transition-transform ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
              <span className="text-sm text-teal-400 font-medium">
                {isOpen ? "Hide" : "Show"} {group} ({groupDrops.length})
              </span>
            </button>

            {isOpen && (
              <div className="mt-2 max-h-96 overflow-y-auto custom-scrollbar">
                <DropRows drops={groupDrops} />
              </div>
            )}
          </div>
        );
      })}
    </Section>
  );
}

function DropRows({ drops }: { drops: Drop[] }) {
  return (
    <div className="space-y-2">
      {drops.map((drop, index) => (
        <div key={index} className="drop-item">
          <div className="flex items-center gap-3 min-w-0">
            <DropImage item={drop.item} />
            <div className="min-w-0">
              <span className="drop-name block truncate text-sm" title={drop.item}>
                {drop.item}
              </span>
              {drop.quantity && (
                <div className="drop-quantity">Qty: {drop.quantity}</div>
              )}
            </div>
          </div>
          <DropChance chance={drop.chance} />
        </div>
      ))}
    </div>
  );
}

function DropImage({ item }: { item: string }) {
  const [isMissing, setIsMissing] = useState(false);

  return (
    <div className="w-8 h-8 bg-slate-600/20 rounded border border-slate-500/30 flex items-center justify-center flex-shrink-0">
      {isMissing ? (
        <FaCoins className="w-4 h-4 text-teal-400" />
      ) : (
        <Image
          src={getDropImagePath(item)}
          alt={item}
          width={32}
          height={32}
          className="rounded"
          onError={() => setIsMissing(true)}
        />
      )}
    </div>
  );
}

function DropChance({ chance }: { chance: string }) {
  // Bloodmoon Massacre: "0.02% (Default) / 0.1% (High Roller)"
  const rolls = chance.match(
    /(.+?)\s*\(Default\)\s*\/\s*(.+?)\s*\(High Roller\)/
  );

  if (!rolls) {
    return (
      <span className="drop-rarity flex-shrink-0 text-sm">{chance}</span>
    );
  }

  return (
    <div className="drop-roll-info">
      <div className="drop-roll-item">
        <span className="drop-roll-label">Default:</span>
        <span className="drop-roll-value text-teal-400">{rolls[1]}</span>
      </div>
      <div className="drop-roll-item">
        <span className="drop-roll-label">High Roll:</span>
        <span className="drop-roll-value text-yellow-400">{rolls[2]}</span>
      </div>
    </div>
  );
}
