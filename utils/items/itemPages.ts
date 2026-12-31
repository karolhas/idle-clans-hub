import { getAllItems, getItem, type GameItem } from "@/utils/gamedata/items";

/** Only items that can be on the market have a page. */
const hasPage = (item: GameItem): boolean =>
  !item.untradeable && !item.unavailable;

/** "Black Knight's Titan Boots" is at "black-knights-titan-boots". */
export const getItemSlug = ({ name }: Pick<GameItem, "name">): string =>
  name
    .toLowerCase()
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const pageItems = getAllItems()
  .filter(hasPage)
  .sort((a, b) => a.name.localeCompare(b.name, "en"));
const itemsBySlug = new Map(pageItems.map((item) => [getItemSlug(item), item]));

/** In alphabetical order. */
export const getPageItems = (): GameItem[] => pageItems;

export const getItemBySlug = (slug: string): GameItem | null =>
  itemsBySlug.get(slug) ?? null;

/** Null when the item has no page. */
export const getItemPath = (itemId: number): string | null => {
  const item = getItem(itemId);
  return item && hasPage(item) ? `/items/${getItemSlug(item)}` : null;
};
