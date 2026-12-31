"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchLatestMarketPrices, fetchMarketSummary } from "@/lib/api/market";
import type {
    LatestPriceEntry,
    MarketSummaryResponse,
} from "@/types/market.types";

// Returning to the page sooner than this reuses the loaded prices
const PRICES_STALE_TIME = 60 * 1000;
const SUMMARY_STALE_TIME = 5 * 60 * 1000;

export function useLatestPricesQuery(enabled = true) {
    return useQuery<LatestPriceEntry[], Error>({
        queryKey: ["market", "prices"],
        queryFn: fetchLatestMarketPrices,
        staleTime: PRICES_STALE_TIME,
        enabled,
    });
}

export function useMarketSummaryQuery(enabled = true) {
    return useQuery<MarketSummaryResponse, Error>({
        queryKey: ["market", "summary", "1d"],
        queryFn: fetchMarketSummary,
        staleTime: SUMMARY_STALE_TIME,
        enabled,
    });
}
