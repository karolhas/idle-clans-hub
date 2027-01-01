// Types describing Idle Clans PlayerMarket endpoints

export interface LatestPriceEntry {
  itemId: number;
  // Current market snapshots
  lowestSellPrice: number; // current lowest sell offer price
  lowestPriceVolume: number; // volume available at lowest price
  highestBuyPrice: number; // current highest buy offer price
  highestPriceVolume: number; // volume at highest buy

  // 24h average
  dailyAveragePrice: number; // included when includeAveragePrice=true
}

export type LatestPricesResponse = LatestPriceEntry[];

export interface MarketSummaryEntry {
  itemId: number;
  tradeVolume: number;
  /** Average price of each half hour with trades, over the last 24 hours. */
  prices?: number[];
}

export type MarketSummaryResponse = Record<string, MarketSummaryEntry>;

// Local index of items from utils/gamedata/items.json
export interface IndexedItem {
  id: number;
  name: string;
  value: number; // in-game sell value
  canSellToGame?: boolean;
}

export interface ProfitableRow {
  itemId: number;
  name: string;
  baseValue: number;
  gameSell: number;
  currentPrice: number;
  profitEach: number;
  profitPercent: number;
  volume?: number | null;
}

export interface UnderpricedRow {
  itemId: number;
  name: string;
  averagePrice1d: number;
  currentPrice: number;
  /** How much below the average, in %. */
  discount: number;
  priceDiff: number;
  volume?: number | null;
}

/** An item bought on the market to be sacrificed. */
export interface RitualBuyRow {
  itemId: number;
  name: string;
  ritualPower: number;
  currentPrice: number;
  goldPerPower: number;
  volume: number;
  totalPower: number;
}

/** An item the player already owns. */
export interface RitualSacrificeRow {
  itemId: number;
  name: string;
  untradeable: boolean;
  ritualPower: number;
  /** The game's price or the highest buy offer, whichever is better. */
  sellsFor: number;
  goldPerPower: number;
}
