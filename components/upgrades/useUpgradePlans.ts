"use client";
import { useMemo } from "react";
import { useLatestPricesQuery, useMarketSummaryQuery } from "@/hooks/queries/useMarketPricesQuery";
import type { Player } from "@/types/player.types";
import { getMoneyMakers, isWorthDoing } from "@/utils/calculator/moneyMakers";
import { getUpgradePlans } from "@/utils/upgrades/planner";

export function useUpgradePlans(player?: Player) {
  const { data: prices } = useLatestPricesQuery();
  const { data: summary } = useMarketSummaryQuery();
  return useMemo(() => {
    if (!player || !prices || !summary) return null;
    const best = getMoneyMakers({ player, mode: "market", prices, summary, capes: false, outfits: false })
      .filter((t) => t.unlocked && t.goldPerHour > 0 && isWorthDoing(t, true))
      .sort((a, b) => b.goldPerHour - a.goldPerHour)[0];
    return { plans: getUpgradePlans(player, prices), best };
  }, [player, prices, summary]);
}
