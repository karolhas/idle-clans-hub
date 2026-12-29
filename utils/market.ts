import { getAllItems } from '@/utils/gamedata/items';
import type { IndexedItem } from '@/types/market.types';

let cachedIndex: Map<number, IndexedItem> | null = null;

export const getItemsIndex = (): Map<number, IndexedItem> => {
  if (cachedIndex) return cachedIndex;
  cachedIndex = new Map(
    getAllItems().map(({ id, name, value, notSellable }) => [
      id,
      { id, name, value, canSellToGame: !notSellable },
    ])
  );
  return cachedIndex;
};

export const getIndexedItem = (itemId: number): IndexedItem | undefined => {
  return getItemsIndex().get(itemId);
};

export const getNegotiationPotionId = (): number | null =>
  getAllItems().find(({ key }) => key === 'potion_of_negotiation')?.id ?? null;

export const computeGameSell = (
  baseValue: number,
  clan10: boolean,
  potion5: boolean
): number => {
  const multiplier = 1 + (clan10 ? 0.1 : 0) + (potion5 ? 0.05 : 0);
  return Math.floor(baseValue * multiplier);
};
