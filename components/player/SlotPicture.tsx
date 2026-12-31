"use client";

import { useState } from "react";
import { Halo } from "@/components/ui/Effects";
import Pic from "@/components/ui/Pic";
import { getItemImage, isEnchanted } from "@/utils/equipmentHelper";
import type { GameItem } from "@/utils/gamedata/items";

const PICTURE_SIZE = 48;

const isGolden = (item: GameItem) => /gold/i.test(item.name);

/** Frame of a gear slot: golden and enchanted items stand out. */
export const getSlotClass = (item: GameItem) => {
  if (isGolden(item)) return "ic-slot ic-slot-gold";
  return isEnchanted(item) ? "ic-slot ic-slot-ench" : "ic-slot";
};

interface SlotPictureProps {
  item: GameItem;
  /** Place among the slots, so that neighbours do not glow together. */
  index: number;
}

/** Picture of worn gear, with a glow when the item is golden or enchanted. */
export default function SlotPicture({ item, index }: SlotPictureProps) {
  const [isMissing, setIsMissing] = useState(false);
  const tier = isGolden(item) ? "gold" : isEnchanted(item) ? "blue" : null;

  const picture = isMissing ? (
    <span className="ic-cap text-center leading-4">{item.name}</span>
  ) : (
    <Pic
      src={getItemImage(item)}
      size={PICTURE_SIZE}
      onError={() => setIsMissing(true)}
    />
  );
  if (!tier) return picture;
  return (
    <Halo tier={tier} index={index}>
      {picture}
    </Halo>
  );
}
