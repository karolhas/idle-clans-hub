"use client";

import { useMemo, useState } from "react";
import type { RitualSacrificeRow } from "@/types/market.types";
import MarketTable, { MarketFilter, type MarketColumn } from "./MarketTable";

const COLUMNS: MarketColumn<RitualSacrificeRow>[] = [
  {
    key: "goldPerPower",
    label: "Gold / RP",
    className: "text-emerald-400 font-bold",
    render: (item) => item.goldPerPower.toFixed(2),
  },
  { key: "ritualPower", label: "RP Each", className: "text-gray-300" },
  { key: "sellsFor", label: "Sells For", className: "text-gray-300" },
];

type Trade = "all" | "tradeable" | "untradeable";

const TRADE_OPTIONS: { value: Trade; label: string }[] = [
  { value: "all", label: "All" },
  { value: "tradeable", label: "Tradeable" },
  { value: "untradeable", label: "Untradeable" },
];

export default function RitualSacrificeTable({
  items,
}: {
  items: RitualSacrificeRow[];
}) {
  const [trade, setTrade] = useState<Trade>("all");
  const rows = useMemo(
    () =>
      trade === "all"
        ? items
        : items.filter((item) => item.untradeable === (trade === "untradeable")),
    [items, trade],
  );

  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-400">
        Gold / RP is what you give up by not selling the item. Sacrificing is
        permanent, so check that you don&apos;t need the item first.
      </p>
      <MarketTable
        id="market-ritual-sacrifice-tip"
        hint="Items you already own. Sells For is the game's price or the highest buy offer, whichever is better."
        items={rows}
        columns={COLUMNS}
        defaultSort={{ key: "goldPerPower", dir: "asc" }}
        filter={
          <MarketFilter
            label="Show"
            value={trade}
            options={TRADE_OPTIONS}
            onChange={setTrade}
          />
        }
      />
    </div>
  );
}
