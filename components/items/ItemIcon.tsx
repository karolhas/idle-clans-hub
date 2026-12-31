import Image from "next/image";
import type { GameItem } from "@/utils/gamedata/items";
import { getItemImage } from "@/utils/equipmentHelper";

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
      width={48}
      height={48}
      className={`${className} object-contain flex-shrink-0`}
    />
  );
}
