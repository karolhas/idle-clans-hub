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
  priceRatio: number;
  priceDiff: number;
  volume?: number | null;
}
