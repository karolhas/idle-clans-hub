"use client";

import { useState } from "react";
import { TbPackage } from "react-icons/tb";
import ItemLink from "@/components/items/ItemLink";
import Panel from "@/components/ui/Panel";
import Pic from "@/components/ui/Pic";
import { useRareDropsQuery } from "@/hooks/queries/useRareDropsQuery";
import { MAX_MILESTONES } from "@/lib/api/apiService";
import type { Player, RareDrop } from "@/types/player.types";
import { getItemImage } from "@/utils/equipmentHelper";
import { getItem, type GameItem } from "@/utils/gamedata/items";

const PICTURE_SIZE = 32;
const SHOWN_AT_FIRST = 12;
const MS_IN_SECOND = 1000;

/** Each item once, the most frequent first. */
const countItems = (drops: RareDrop[]) => {
  const counts = new Map<number, number>();
  drops.forEach(({ itemId }) =>
    counts.set(itemId, (counts.get(itemId) ?? 0) + 1)
  );
  return [...counts]
    .map(([itemId, count]) => ({ item: getItem(itemId), count }))
    .filter((entry): entry is { item: GameItem; count: number } =>
      Boolean(entry.item)
    )
    .sort((a, b) => b.count - a.count);
};

const formatDay = (timestamp: number): string =>
  new Date(timestamp * MS_IN_SECOND).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

/** Rare items among the player's last milestones; an extra, so it has no error. */
export default function NotedDrops({ player }: { player: Player }) {
  const [isOpen, setIsOpen] = useState(false);
  const { data: drops = [] } = useRareDropsQuery(player);
  const items = countItems(drops);
  if (items.length === 0) return null;

  const total = items.reduce((sum, { count }) => sum + count, 0);
  const since = Math.min(...drops.map(({ timestamp }) => timestamp));

  return (
    <Panel
      title="Latest rare items"
      action={
        <span className="ic-tag">
          {total} since {formatDay(since)}
        </span>
      }
    >
      <ul className="ic-noted">
        {(isOpen ? items : items.slice(0, SHOWN_AT_FIRST)).map(
          ({ item, count }) => (
            <li key={item.id} className="ic-row">
              <ItemPicture item={item} />
              <span className="ic-strong min-w-0 leading-5">
                <ItemLink itemId={item.id}>{item.name}</ItemLink>
              </span>
              <span className="ic-figure-sm">{count}</span>
            </li>
          )
        )}
      </ul>
      {items.length > SHOWN_AT_FIRST && (
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen(!isOpen)}
          className="ic-btn ic-btn-sm mt-3"
        >
          {isOpen ? "Show fewer" : `Show all ${items.length}`}
        </button>
      )}
      <p className="ic-small ic-muted mt-3">
        From bosses, enemies, skills and events. The game keeps only the last{" "}
        {MAX_MILESTONES} milestones of a player, so older ones are not here.
      </p>
    </Panel>
  );
}

/** Some of the items have no picture on the Hub yet. */
function ItemPicture({ item }: { item: GameItem }) {
  const [isMissing, setIsMissing] = useState(false);

  if (isMissing) return <TbPackage size={PICTURE_SIZE} className="ic-muted" />;
  return (
    <Pic
      src={getItemImage(item)}
      size={PICTURE_SIZE}
      onError={() => setIsMissing(true)}
    />
  );
}
