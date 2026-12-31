import type { LatestPricesResponse } from "@/types/market.types";
import type {
  ItemOffers,
  PriceLevel,
  PricePeriod,
  PricePoint,
} from "@/types/itemMarket.types";
import { MARKET_TIMEOUT, PRICES_URL } from "./config";
import { getJson } from "./http";

const DAY_IN_SECONDS = 86400;

interface ApiPriceLevel {
  key: number;
  value: number;
}

interface ApiItemOffers {
  lowestSellPricesWithVolume: ApiPriceLevel[] | null;
  highestBuyPricesWithVolume: ApiPriceLevel[] | null;
  averagePrice1Day: number;
  averagePrice7Days: number;
  averagePrice30Days: number;
  tradeVolume1Day: number;
}

interface ApiPricePoint {
  timestamp: string;
  /** The API spells it this way. */
  lowesSellPrice: number;
  highestSellPrice: number;
  averagePrice: number;
  tradeVolume: number;
}

const toPriceLevels = (levels: ApiPriceLevel[] | null): PriceLevel[] =>
  (levels ?? []).map(({ key, value }) => ({ price: key, volume: value }));

export const fetchItemOffers = async (itemId: number): Promise<ItemOffers> => {
  const data = await getJson<ApiItemOffers>(
    `${PRICES_URL}/latest/comprehensive/${itemId}`,
    {
      timeout: MARKET_TIMEOUT,
      errorMessage: "Failed to load offers. Please try again.",
    }
  );
  return {
    sellOffers: toPriceLevels(data.lowestSellPricesWithVolume).sort(
      (a, b) => a.price - b.price
    ),
    buyOffers: toPriceLevels(data.highestBuyPricesWithVolume).sort(
      (a, b) => b.price - a.price
    ),
    averagePrice1d: data.averagePrice1Day,
    averagePrice7d: data.averagePrice7Days,
    averagePrice30d: data.averagePrice30Days,
    volume1d: data.tradeVolume1Day,
  };
};

export const fetchItemPriceHistory = async (
  itemId: number,
  period: PricePeriod
): Promise<PricePoint[]> => {
  const points = await getJson<ApiPricePoint[]>(
    `${PRICES_URL}/history/${itemId}`,
    {
      params: { period },
      timeout: MARKET_TIMEOUT,
      errorMessage: "Failed to load price history. Please try again.",
    }
  );
  return points
    .map((point) => ({
      time: Date.parse(point.timestamp),
      average: point.averagePrice,
      low: point.lowesSellPrice,
      high: point.highestSellPrice,
      volume: point.tradeVolume,
    }))
    .sort((a, b) => a.time - b.time);
};

interface DatedPrice {
  price: number;
  /** When the prices were loaded; pages can be built up to a day later. */
  date: Date;
}

/**
 * Average price of an item over 24 hours, for text rendered on the server. All
 * item pages share one cached response, so building them does not run into the
 * API's rate limit. Null when unknown.
 */
export const fetchCachedAveragePrice = async (
  itemId: number
): Promise<DatedPrice | null> => {
  try {
    const response = await fetch(`${PRICES_URL}/latest?includeAveragePrice=true`, {
      // A shorter time here would also rebuild every item page that often
      next: { revalidate: DAY_IN_SECONDS },
      signal: AbortSignal.timeout(MARKET_TIMEOUT),
    });
    if (!response.ok) return null;
    const prices: LatestPricesResponse = await response.json();
    const price = prices.find((entry) => entry.itemId === itemId)?.dailyAveragePrice;
    const date = response.headers.get("date");
    return price && date ? { price, date: new Date(date) } : null;
  } catch {
    // The page is still useful without this sentence
    return null;
  }
};
