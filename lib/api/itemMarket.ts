import axios from "axios";
import type { LatestPricesResponse } from "@/types/market.types";
import type {
  ItemOffers,
  PriceLevel,
  PricePeriod,
  PricePoint,
} from "@/types/itemMarket.types";
import { API_BASE_URL, MARKET_TIMEOUT } from "./config";

const PRICES_URL = `${API_BASE_URL}/PlayerMarket/items/prices`;
const HOUR_IN_SECONDS = 3600;
const TOO_MANY_REQUESTS = 429;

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

const toError = (error: unknown, message: string): Error =>
  axios.isAxiosError(error) && error.response?.status === TOO_MANY_REQUESTS
    ? new Error("Too many requests. Please try again in a moment.")
    : new Error(message);

const toPriceLevels = (levels: ApiPriceLevel[] | null): PriceLevel[] =>
  (levels ?? []).map(({ key, value }) => ({ price: key, volume: value }));

export const fetchItemOffers = async (itemId: number): Promise<ItemOffers> => {
  try {
    const { data } = await axios.get<ApiItemOffers>(
      `${PRICES_URL}/latest/comprehensive/${itemId}`,
      { timeout: MARKET_TIMEOUT }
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
  } catch (error) {
    throw toError(error, "Failed to load offers. Please try again.");
  }
};

export const fetchItemPriceHistory = async (
  itemId: number,
  period: PricePeriod
): Promise<PricePoint[]> => {
  try {
    const { data } = await axios.get<ApiPricePoint[]>(
      `${PRICES_URL}/history/${itemId}`,
      { params: { period }, timeout: MARKET_TIMEOUT }
    );
    return (data ?? [])
      .map((point) => ({
        time: Date.parse(point.timestamp),
        average: point.averagePrice,
        low: point.lowesSellPrice,
        high: point.highestSellPrice,
        volume: point.tradeVolume,
      }))
      .sort((a, b) => a.time - b.time);
  } catch (error) {
    throw toError(error, "Failed to load price history. Please try again.");
  }
};

/**
 * Average price of an item over the last 24 hours, for text rendered on the
 * server. All item pages share one cached response, so building them does not
 * run into the API's rate limit. Null when unknown.
 */
export const fetchCachedAveragePrice = async (
  itemId: number
): Promise<number | null> => {
  try {
    const response = await fetch(`${PRICES_URL}/latest?includeAveragePrice=true`, {
      next: { revalidate: HOUR_IN_SECONDS },
      signal: AbortSignal.timeout(MARKET_TIMEOUT),
    });
    if (!response.ok) return null;
    const prices: LatestPricesResponse = await response.json();
    return prices.find((entry) => entry.itemId === itemId)?.dailyAveragePrice || null;
  } catch {
    // The page is still useful without this sentence
    return null;
  }
};
