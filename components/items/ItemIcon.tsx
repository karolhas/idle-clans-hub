import Image from "next/image";
import type { GameItem } from "@/utils/gamedata/items";
import { getItemImage } from "@/utils/equipmentHelper";

// One size for every place, so that each icon is resized only once
const ICON_SIZE = 48;

export default function ItemIcon({
  item,
  className = "w-8 h-8",
}: {
  item: GameItem;
  className?: string;
}) {
  return (
    <Image
      src={getItemImage(item)}
      alt=""
      width={ICON_SIZE}
      height={ICON_SIZE}
      className={`${className} object-contain flex-shrink-0`}
    />
  );
}
