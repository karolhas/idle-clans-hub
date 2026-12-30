"use client";

import { useMemo, useState } from "react";
import type { RitualBuyRow } from "@/types/market.types";
import MarketTable, { MarketFilter, type MarketColumn } from "./MarketTable";

const COLUMNS: MarketColumn<RitualBuyRow>[] = [
  {
    key: "goldPerPower",
    label: "Gold / RP",
    className: "text-emerald-400 font-bold",
    render: (item) => item.goldPerPower.toFixed(2),
  },
  { key: "ritualPower", label: "RP Each", className: "text-gray-300" },
  { key: "currentPrice", label: "Market Price", className: "text-gray-300" },
  { key: "volume", label: "Volume", className: "text-gray-400 font-mono" },
  {
    key: "totalPower",
    label: "Total RP",
    className: "text-emerald-400 font-medium",
  },
];

const VOLUME_OPTIONS = [1, 10, 100, 1000, 10000].map((value) => ({
  value,
  label: value === 1 ? "Any" : `${value.toLocaleString("en-US")}+`,
}));

export default function RitualBuyTable({ items }: { items: RitualBuyRow[] }) {
  const [minVolume, setMinVolume] = useState(10);
  const rows = useMemo(
    () => items.filter(({ volume }) => volume >= minVolume),
    [items, minVolume],
  );

  return (
    <MarketTable
      id="market-ritual-buy-tip"
      hint="Items to buy from players and sacrifice. Volume and total RP only count units at the lowest price."
      items={rows}
      columns={COLUMNS}
      defaultSort={{ key: "goldPerPower", dir: "asc" }}
      filter={
        <MarketFilter
          label="Min. volume"
          value={minVolume}
          options={VOLUME_OPTIONS}
          onChange={setMinVolume}
        />
      }
    />
  );
}
