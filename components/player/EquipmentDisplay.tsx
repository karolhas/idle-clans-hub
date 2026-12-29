import React, { useMemo, useState } from "react";
import Image from "next/image";
import { Tooltip } from "react-tooltip";
import { Equipment } from "@/types/player.types";
import {
  equipmentNames,
  getItemImage,
  getItemWikiName,
  isEnchanted,
} from "@/utils/equipmentHelper";
import { getItem } from "@/utils/gamedata/items";
import { sumItemStats } from "@/utils/itemStats";
import { FaFistRaised } from "react-icons/fa";
import { GiMagicSwirl, GiBowman } from "react-icons/gi";
import { WikiModal } from "../modals/WikiModal";

interface EquipmentDisplayProps {
  equipment?: Equipment;
}

interface StatRowProps {
  label: string;
  icon: React.ElementType;
  strength: number;
  accuracy: number;
  defence: number;
  colorClass: string;
}

export default function EquipmentDisplay({ equipment }: EquipmentDisplayProps) {
  const [selectedItem, setSelectedItem] = useState<string | null>(null);

  const [failedImages, setFailedImages] = useState<string[]>([]);

  const stats = useMemo(
    () =>
      sumItemStats(
        Object.keys(equipmentNames).map((slot) => equipment?.[slot]),
      ),
    [equipment],
  );

  const handleCloseWiki = () => {
    setSelectedItem(null);
  };

  const renderSlot = (slot: string) => {
    const item = getItem(equipment?.[slot]);
    const tooltipId = `tooltip-equip-${slot}`;
    const enchanted = item !== null && isEnchanted(item);
    const image = item && getItemImage(item);

    return (
      <div className="flex flex-col items-center gap-1">
        <div className="relative group">
          <div
            className={`sm:w-[72px] sm:h-[72px] w-14 h-14 bg-black/30 border border-white/10 rounded-xl flex items-center justify-center relative transition-all duration-300 ${
              item
                ? "hover:border-emerald-500/50 cursor-pointer"
                : "hover:border-white/20"
            } ${enchanted ? "ring-1 ring-blue-400/30" : ""}`}
            data-tooltip-id={tooltipId}
            onClick={() => item && setSelectedItem(getItemWikiName(item))}
          >
            {item && image && !failedImages.includes(image) && (
              <Image
                src={image}
                alt={item.name}
                width={40}
                height={40}
                className={`w-8 h-8 sm:w-10 sm:h-10 object-contain ${
                  enchanted
                    ? "animate-pulse drop-shadow-[0_0_5px_rgba(59,130,246,0.5)]"
                    : ""
                }`}
                style={{
                  filter: /gold/i.test(item.name)
                    ? "drop-shadow(0 0 8px rgba(255, 215, 0, 0.6))"
                    : enchanted
                    ? "drop-shadow(0 0 8px rgba(0, 191, 255, 0.6))"
                    : "none",
                }}
                unoptimized
                onError={() => setFailedImages((failed) => [...failed, image])}
              />
            )}
            {item && image && failedImages.includes(image) && (
              <span className="px-1 text-center text-[9px] leading-tight text-gray-300 break-words min-w-0">
                {item.name}
              </span>
            )}
          </div>

          <Tooltip id={tooltipId} place="top" className="z-50">
            {item?.name || "Empty"}
          </Tooltip>
        </div>
        <span className="text-[9px] text-gray-400 font-medium capitalize">
          {equipmentNames[slot]}
        </span>
      </div>
    );
  };

  const StatRow = ({
    label,
    icon: Icon,
    strength,
    accuracy,
    defence,
    colorClass,
  }: StatRowProps) => (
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

      {selectedItem && (
        <div className="wiki-modal">
          <WikiModal
            isOpen={!!selectedItem}
            onClose={handleCloseWiki}
            itemName={selectedItem}
          />
        </div>
      )}
    </div>
  );
}
