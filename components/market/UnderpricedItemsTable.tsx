"use client";

import { useMemo } from "react";
import type { UnderpricedRow } from "@/types/market.types";
import MarketTable, { PercentBadge, type MarketColumn } from "./MarketTable";

const COLUMNS: MarketColumn<UnderpricedRow>[] = [
  { key: "averagePrice1d", label: "Daily Avg", className: "text-gray-300" },
  {
    key: "currentPrice",
    label: "Current",
    className: "text-emerald-300 font-medium",
  },
  {
    key: "priceRatio",
    label: "Ratio",
    className: "",
    render: (item) => <PercentBadge value={item.priceRatio} />,
  },
  { key: "priceDiff", label: "Diff", className: "text-emerald-400 font-medium" },
  { key: "volume", label: "Volume", className: "text-gray-400 font-mono" },
];

export default function UnderpricedItemsTable({
  items,
}: {
  items: UnderpricedRow[];
}) {
  const available = useMemo(() => items.filter((item) => item.volume), [items]);

  return (
    <MarketTable
      id="market-underpriced-tip"
      hint="Items listed below their daily average price."
      items={available}
      columns={COLUMNS}
      defaultSort={{ key: "priceRatio", dir: "asc" }}
    />
  );
}
