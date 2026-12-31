import type { ReactNode } from "react";
import Pic from "@/components/ui/Pic";
import { getItemImage } from "@/utils/equipmentHelper";
import { getItem } from "@/utils/gamedata/items";
import ItemLink from "./ItemLink";

const PICTURE_SIZE = 32;

interface ItemCellProps {
  itemId: number;
  name: string;
  /** Said under the name where there is room. */
  note?: ReactNode;
}

/** Picture and name of an item in a table. */
export default function ItemCell({ itemId, name, note }: ItemCellProps) {
  const item = getItem(itemId);
  return (
    <span className="ic-item">
      {item && <Pic src={getItemImage(item)} size={PICTURE_SIZE} />}
      <span className="min-w-0">
        <span className="block leading-5">
          <ItemLink itemId={itemId}>{name}</ItemLink>
        </span>
        {note && (
          <span className="ic-cap ic-muted ic-hide-sm font-normal">{note}</span>
        )}
      </span>
    </span>
  );
}
