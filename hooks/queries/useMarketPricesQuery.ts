"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { fetchLatestMarketPrices, fetchMarketSummary } from "@/lib/api/market";
import {
    computeGameSell,
    getIndexedItem,
    getItemsIndex,
    getNegotiationPotionId,
    getRitualBuyRows,
    getRitualSacrificeRows,
} from "@/utils/market";
import type {
    LatestPriceEntry,
    MarketSummaryResponse,
    ProfitableRow,
    RitualBuyRow,
    RitualSacrificeRow,
    UnderpricedRow,
} from "@/types/market.types";

// Returning to the page sooner than this reuses the loaded prices
const PRICES_STALE_TIME = 60 * 1000;
const SUMMARY_STALE_TIME = 5 * 60 * 1000;

// A new array on every render would recompute all rows
const NO_PRICES: LatestPriceEntry[] = [];

interface UseMarketPricesQueryResult {
    loading: boolean;
    error: string | null;
    profitable: ProfitableRow[];
    underpriced: UnderpricedRow[];
    ritualBuys: RitualBuyRow[];
    ritualSacrifices: RitualSacrificeRow[];
    refresh: () => void;
    autoPotionCost: number;
}

export function useLatestPricesQuery(enabled = true) {
    return useQuery<LatestPriceEntry[], Error>({
        queryKey: ["market", "prices"],
        queryFn: () => fetchLatestMarketPrices(true),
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

export function useMarketPricesQuery(
    clan10: boolean,
    potion5: boolean
): UseMarketPricesQueryResult {
    const { data: latest = NO_PRICES, isFetching, error, refetch } = useLatestPricesQuery();

    const autoPotionCost = useMemo(() => {
        const potionId = getNegotiationPotionId();
        if (potionId == null) return 0;
        const entry = latest.find((e) => e.itemId === potionId);
        return typeof entry?.lowestSellPrice === "number" && entry.lowestSellPrice > 0
            ? entry.lowestSellPrice
            : 0;
    }, [latest]);

    const { profitable, underpriced } = useMemo(() => {
        const profitableRows: ProfitableRow[] = [];
        const underpricedRows: UnderpricedRow[] = [];

        getItemsIndex();

        for (const entry of latest) {
            const base =
                entry && typeof entry.itemId === "number"
                    ? getIndexedItem(entry.itemId)
                    : undefined;
            if (!base) continue;

            const lowest =
                typeof entry.lowestSellPrice === "number" && entry.lowestSellPrice > 0
                    ? entry.lowestSellPrice
                    : null;
            if (!lowest) continue;

            const avg =
                typeof entry.dailyAveragePrice === "number" && entry.dailyAveragePrice > 0
                    ? entry.dailyAveragePrice
                    : null;

            const gameSell = computeGameSell(base.value, clan10, potion5);

            const canSell = base.canSellToGame !== false;
            const profitEach = gameSell - lowest;
            if (canSell && profitEach > 0) {
                profitableRows.push({
                    itemId: base.id,
                    name: base.name,
                    baseValue: base.value,
                    gameSell,
                    currentPrice: lowest,
                    profitEach,
                    profitPercent: (profitEach / lowest) * 100,
                    volume:
                        typeof entry.lowestPriceVolume === "number"
                            ? entry.lowestPriceVolume
                            : null,
                });
            }

            if (avg && lowest < avg) {
                underpricedRows.push({
                    itemId: base.id,
                    name: base.name,
                    averagePrice1d: avg,
                    currentPrice: lowest,
                    priceRatio: (lowest / avg) * 100,
                    priceDiff: avg - lowest,
                    volume:
                        typeof entry.lowestPriceVolume === "number"
                            ? entry.lowestPriceVolume
                            : null,
                });
            }
        }

        return { profitable: profitableRows, underpriced: underpricedRows };
    }, [latest, clan10, potion5]);

    const ritualBuys = useMemo(() => getRitualBuyRows(latest), [latest]);
    // Empty until prices load, so that buy offers are never left out
    const ritualSacrifices = useMemo(
        () =>
            latest.length > 0
                ? getRitualSacrificeRows(latest, clan10, potion5)
                : [],
        [latest, clan10, potion5]
    );

    return {
        loading: isFetching,
        error: error?.message ?? null,
        profitable,
        underpriced,
        ritualBuys,
        ritualSacrifices,
        refresh: refetch,
        autoPotionCost,
    };
}
