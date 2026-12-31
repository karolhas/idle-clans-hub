import React, { useState } from "react";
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
import { WikiModal } from "../modals/WikiModal";
import EquipmentLayout from "./EquipmentLayout";

interface EquipmentDisplayProps {
  equipment?: Equipment;
}

export default function EquipmentDisplay({ equipment }: EquipmentDisplayProps) {
  const [selectedItem, setSelectedItem] = useState<string | null>(null);

  const [failedImages, setFailedImages] = useState<string[]>([]);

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

  return (
    <>
      <EquipmentLayout
        itemIds={Object.keys(equipmentNames).map((slot) => equipment?.[slot])}
        renderSlot={renderSlot}
      />

      {selectedItem && (
        <div className="wiki-modal">
          <WikiModal
            isOpen={!!selectedItem}
            onClose={handleCloseWiki}
            itemName={selectedItem}
          />
        </div>
      )}
    </>
  );
}
