import { getAllItems } from '@/utils/gamedata/items';
import type {
  IndexedItem,
  LatestPriceEntry,
  ProfitableRow,
  RitualBuyRow,
  RitualSacrificeRow,
  UnderpricedRow,
} from '@/types/market.types';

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

/** Lowest price of the potion that makes the game pay more; 0 when unknown. */
export const getNegotiationPotionPrice = (prices: LatestPriceEntry[]): number => {
  const potionId = getNegotiationPotionId();
  const entry = prices.find(({ itemId }) => itemId === potionId);
  return entry?.lowestSellPrice ?? 0;
};

export const computeGameSell = (
  baseValue: number,
  clan10: boolean,
  potion5: boolean
): number => {
  const multiplier = 1 + (clan10 ? 0.1 : 0) + (potion5 ? 0.05 : 0);
  return Math.floor(baseValue * multiplier);
};

/** Items that players sell for less than the game pays. */
export const getProfitableRows = (
  prices: LatestPriceEntry[],
  clan10: boolean,
  potion5: boolean
): ProfitableRow[] =>
  prices.flatMap(({ itemId, lowestSellPrice, lowestPriceVolume }) => {
    const item = getIndexedItem(itemId);
    if (!item?.canSellToGame || !(lowestSellPrice > 0)) return [];

    const gameSell = computeGameSell(item.value, clan10, potion5);
    const profitEach = gameSell - lowestSellPrice;
    if (profitEach <= 0) return [];
    return [
      {
        itemId,
        name: item.name,
        baseValue: item.value,
        gameSell,
        currentPrice: lowestSellPrice,
        profitEach,
        profitPercent: (profitEach / lowestSellPrice) * 100,
        volume: lowestPriceVolume ?? null,
      },
    ];
  });

/** Items that cost less than their average of the last 24 hours. */
export const getUnderpricedRows = (
  prices: LatestPriceEntry[]
): UnderpricedRow[] =>
  prices.flatMap((entry) => {
    const { itemId, lowestSellPrice, lowestPriceVolume, dailyAveragePrice } =
      entry;
    const item = getIndexedItem(itemId);
    if (!item || !(lowestSellPrice > 0) || !(lowestSellPrice < dailyAveragePrice))
      return [];
    return [
      {
        itemId,
        name: item.name,
        averagePrice1d: dailyAveragePrice,
        currentPrice: lowestSellPrice,
        discount: (1 - lowestSellPrice / dailyAveragePrice) * 100,
        priceDiff: dailyAveragePrice - lowestSellPrice,
        volume: lowestPriceVolume ?? null,
      },
    ];
  });

/** What ritual power costs when the items for it are bought from players. */
export const getRitualBuyRows = (prices: LatestPriceEntry[]): RitualBuyRow[] => {
  const pricesById = new Map(prices.map((entry) => [entry.itemId, entry]));

  return getAllItems().flatMap(({ id, name, ritualPower }) => {
    const entry = pricesById.get(id);
    if (!ritualPower || !entry) return [];

    const { lowestSellPrice, lowestPriceVolume } = entry;
    if (!(lowestSellPrice > 0 && lowestPriceVolume > 0)) return [];

    return [
      {
        itemId: id,
        name,
        ritualPower,
        currentPrice: lowestSellPrice,
        goldPerPower: lowestSellPrice / ritualPower,
        volume: lowestPriceVolume,
        totalPower: ritualPower * lowestPriceVolume,
      },
    ];
  });
};

/** What ritual power costs when owned items are sacrificed instead of sold. */
export const getRitualSacrificeRows = (
  prices: LatestPriceEntry[],
  clan10: boolean,
  potion5: boolean
): RitualSacrificeRow[] => {
  const pricesById = new Map(prices.map((entry) => [entry.itemId, entry]));

  return getAllItems().flatMap((item) => {
    const { id, name, value, notSellable, untradeable, ritualPower } = item;
    if (!ritualPower) return [];

    const gameSell = notSellable ? 0 : computeGameSell(value, clan10, potion5);
    const sellsFor = Math.max(gameSell, pricesById.get(id)?.highestBuyPrice ?? 0);
    return [
      {
        itemId: id,
        name,
        untradeable: Boolean(untradeable),
        ritualPower,
        sellsFor,
        goldPerPower: sellsFor / ritualPower,
      },
    ];
  });
};
