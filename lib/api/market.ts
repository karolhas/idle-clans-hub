import axios from 'axios';
import type { LatestPricesResponse } from '@/types/market.types';
import { API_BASE_URL, MARKET_TIMEOUT } from './config';

export const fetchLatestMarketPrices = async (
  includeAveragePrice: boolean = true
): Promise<LatestPricesResponse> => {
  const url = `${API_BASE_URL}/PlayerMarket/items/prices/latest`;
  try {
    const response = await axios.get(url, {
      params: { includeAveragePrice, _: Date.now() }, // skips the browser cache
      timeout: MARKET_TIMEOUT,
    });
    return (response.data ?? []) as LatestPricesResponse;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.code === 'ECONNABORTED') {
        throw new Error('Market request timed out');
      }
      const msg = error.response?.data?.message || 'Failed to load market prices';
      throw new Error(msg);
    }
    throw new Error('Failed to load market prices');
  }
};
