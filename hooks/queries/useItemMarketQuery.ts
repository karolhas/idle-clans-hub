"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchItemOffers, fetchItemPriceHistory } from "@/lib/api/itemMarket";
import type { ItemOffers, PricePeriod, PricePoint } from "@/types/itemMarket.types";

const OFFERS_STALE_TIME = 60 * 1000;

export function useItemOffersQuery(itemId: number) {
  return useQuery<ItemOffers, Error>({
    queryKey: ["market", "offers", itemId],
    queryFn: () => fetchItemOffers(itemId),
    staleTime: OFFERS_STALE_TIME,
  });
}

interface PriceHistory {
  /** The period of these points, also while another one is loading. */
  period: PricePeriod;
  points: PricePoint[];
}

export function useItemPriceHistoryQuery(itemId: number, period: PricePeriod) {
  return useQuery<PriceHistory, Error>({
    queryKey: ["market", "history", itemId, period],
    queryFn: async () => ({
      period,
      points: await fetchItemPriceHistory(itemId, period),
    }),
    // The old chart stays visible while another period loads
    placeholderData: keepPreviousData,
  });
}
