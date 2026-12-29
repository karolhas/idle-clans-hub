"use client";

import { useMemo } from "react";
import type { ProfitableRow } from "@/types/market.types";
import MarketTable, { PercentBadge, type MarketColumn } from "./MarketTable";

type RowWithTotal = ProfitableRow & { totalProfit: number };

const COLUMNS: MarketColumn<RowWithTotal>[] = [
  { key: "gameSell", label: "Game Sell", className: "text-gray-300" },
  { key: "currentPrice", label: "Market Price", className: "text-gray-300" },
  { key: "volume", label: "Volume", className: "text-gray-400 font-mono" },
  {
    key: "profitEach",
    label: "Profit/E",
    className: "text-emerald-400 font-medium",
  },
  {
    key: "totalProfit",
    label: "Total",
    className: "text-emerald-400 font-bold",
  },
  {
    key: "profitPercent",
    label: "Profit %",
    className: "",
    render: (item) => <PercentBadge value={item.profitPercent} />,
  },
];

interface ProfitableItemsTableProps {
  items: ProfitableRow[];
  potionEnabled?: boolean;
  /** Taken off the total profit when the potion is on. */
  potionCost?: number;
}

export default function ProfitableItemsTable({
  items,
  potionEnabled = false,
  potionCost = 0,
}: ProfitableItemsTableProps) {
  const rows = useMemo(() => {
    const cost = potionEnabled ? potionCost : 0;
    return items
      .map((item) => ({
        ...item,
        totalProfit: item.profitEach * (item.volume ?? 0) - cost,
      }))
      .filter((item) => item.volume && item.totalProfit > 0);
  }, [items, potionEnabled, potionCost]);

  return (
    <MarketTable
      id="market-profitable-tip"
      hint="Items that can be bought from players and sold to the game for profit."
      items={rows}
      columns={COLUMNS}
      defaultSort={{ key: "profitPercent", dir: "desc" }}
    />
  );
}
