import type { LatestPricesResponse, MarketSummaryResponse } from '@/types/market.types';
import { MARKET_TIMEOUT } from './config';
import { getJson } from './http';

/** Prices of all items, at most about a minute older than the API's own. */
export const fetchLatestMarketPrices = (): Promise<LatestPricesResponse> =>
  getJson<LatestPricesResponse>('/api/market/prices', {
    timeout: MARKET_TIMEOUT,
    errorMessage: 'Failed to load market prices',
  });

/** Trades of the last 24 hours by item id; items without trades are left out. */
export const fetchMarketSummary = (): Promise<MarketSummaryResponse> =>
  getJson<MarketSummaryResponse>('/api/market/summary', {
    timeout: MARKET_TIMEOUT,
    errorMessage: 'Failed to load market volumes',
  });
