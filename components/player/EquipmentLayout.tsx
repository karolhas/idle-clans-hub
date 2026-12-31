import type { ElementType, ReactNode } from "react";
import { FaFistRaised } from "react-icons/fa";
import { GiBowman, GiMagicSwirl } from "react-icons/gi";
import { sumItemStats } from "@/utils/itemStats";

interface StatRowProps {
  label: string;
  icon: ElementType;
  strength: number;
  accuracy: number;
  defence: number;
  colorClass: string;
}

function StatRow({
  label,
  icon: Icon,
  strength,
  accuracy,
  defence,
  colorClass,
}: StatRowProps) {
  return (
    <div
      className={`p-2 rounded-lg bg-white/5 border border-white/5 ${colorClass}`}
    >
      <div className="flex items-center gap-2 mb-2 text-xs font-bold opacity-90 border-b border-white/5 pb-1">
        <Icon className="text-sm" /> {label}
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        <div className="flex flex-col items-center bg-black/20 rounded p-1">
          <span className="text-[8px] uppercase tracking-wider opacity-60 mb-0.5 font-semibold">
            Str
          </span>
          <span className="font-mono font-medium text-xs sm:text-sm">
            {strength}
          </span>
        </div>
        <div className="flex flex-col items-center bg-black/20 rounded p-1">
          <span className="text-[8px] uppercase tracking-wider opacity-60 mb-0.5 font-semibold">
            Acc
          </span>
          <span className="font-mono font-medium text-xs sm:text-sm">
            {accuracy}
          </span>
        </div>
        <div className="flex flex-col items-center bg-black/20 rounded p-1">
          <span className="text-[8px] uppercase tracking-wider opacity-60 mb-0.5 font-semibold">
            Def
          </span>
          <span className="font-mono font-medium text-xs sm:text-sm">
            {defence}
          </span>
        </div>
      </div>
    </div>
  );
}

interface EquipmentLayoutProps {
  /** Items whose combined stats are shown next to the slots. */
  itemIds: (number | string | null | undefined)[];
  renderSlot: (slot: string) => ReactNode;
}

/** Slots placed as in the game, with the stats of the whole set. */
export default function EquipmentLayout({
  itemIds,
  renderSlot,
}: EquipmentLayoutProps) {
  const stats = sumItemStats(itemIds);

  return (
    <div className="flex flex-col md:flex-row gap-6">
      {/* Equipment Grid - Expanded */}
      <div className="flex gap-4 justify-center xl:justify-start flex-grow flex-wrap sm:flex-nowrap">
        {/* Accessories Column */}
        <div className="flex flex-row sm:flex-col gap-3 order-2 sm:order-1 w-full sm:w-auto justify-center sm:justify-start">
          {renderSlot("ammunition")}
          {renderSlot("earrings")}
          {renderSlot("amulet")}
          {renderSlot("jewellery")}
          {renderSlot("bracelet")}
        </div>

        {/* Main Gear Grid */}
        <div className="grid grid-cols-3 gap-x-3 gap-y-3 order-1 sm:order-2">
          {renderSlot("pet")}
          {renderSlot("head")}
          {renderSlot("cape")}

          {renderSlot("rightHand")}
          {renderSlot("body")}
          {renderSlot("leftHand")}

          {renderSlot("gloves")}
          {renderSlot("legs")}
          {renderSlot("belt")}

          <div className="col-start-2">{renderSlot("boots")}</div>
        </div>
      </div>

      {/* Stats Panel - Compact */}
      <div className="md:w-1/2 w-full flex flex-col justify-center gap-4">
        <StatRow
          label="Melee"
          icon={FaFistRaised}
          strength={stats.strength}
          accuracy={stats.accuracy}
          defence={stats.defence}
          colorClass="text-orange-400 border-orange-500/20 bg-orange-900/20"
        />
        <StatRow
          label="Ranged"
          icon={GiBowman}
          strength={stats.archeryStrength}
          accuracy={stats.archeryAccuracy}
          defence={stats.archeryDefence}
          colorClass="text-cyan-400 border-cyan-500/20 bg-cyan-900/20"
        />
        <StatRow
          label="Magic"
          icon={GiMagicSwirl}
          strength={stats.magicStrength}
          accuracy={stats.magicAccuracy}
          defence={stats.magicDefence}
          colorClass="text-fuchsia-400 border-fuchsia-500/20 bg-fuchsia-900/20"
        />
      </div>
    </div>
  );
}
