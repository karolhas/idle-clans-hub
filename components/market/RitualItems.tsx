"use client";

import { useMemo, useState } from "react";
import Select from "@/components/ui/Select";
import { useLatestPricesQuery } from "@/hooks/queries/useMarketPricesQuery";
import type {
  LatestPriceEntry,
  RitualBuyRow,
  RitualSacrificeRow,
} from "@/types/market.types";
import { formatNumber } from "@/utils/format";
import { getRitualBuyRows, getRitualSacrificeRows } from "@/utils/market";
import MarketTable, { type MarketColumn } from "./MarketTable";
import MarketViews from "./MarketViews";

const COST_COLUMN = {
  key: "goldPerPower",
  label: "Gold per power",
  className: "ic-strong",
  isMain: true,
  render: ({ goldPerPower }: { goldPerPower: number }) =>
    goldPerPower.toFixed(2),
} as const;

const BUY_COLUMNS: MarketColumn<RitualBuyRow>[] = [
  COST_COLUMN,
  { key: "ritualPower", label: "Power each", isMain: true },
  { key: "currentPrice", label: "Lowest price" },
  { key: "volume", label: "For sale", className: "ic-soft" },
  { key: "totalPower", label: "Total power", className: "ic-soft" },
];

const SACRIFICE_COLUMNS: MarketColumn<RitualSacrificeRow>[] = [
  COST_COLUMN,
  { key: "ritualPower", label: "Power each", isMain: true },
  { key: "sellsFor", label: "Sells for", className: "ic-soft" },
];

const VOLUME_OPTIONS = [1, 10, 100, 1000, 10000].map((value) => ({
  value,
  label:
    value === 1 ? "Any number for sale" : `At least ${formatNumber(value)} for sale`,
}));
const DEFAULT_VOLUME = 10;

type Trade = "all" | "tradeable" | "untradeable";

const TRADE_OPTIONS: { value: Trade; label: string }[] = [
  { value: "all", label: "All items" },
  { value: "tradeable", label: "Tradeable" },
  { value: "untradeable", label: "Untradeable" },
];

/** What selling to the game pays with the usual clan bonus. */
const HAS_CLAN_BONUS = true;
const HAS_POTION = false;

/** The cheapest ways to get ritual power for Invocation. */
export default function RitualItems() {
  const { data: prices } = useLatestPricesQuery();
  return (
    <>
      <ItemsToBuy prices={prices} />
      <h2 className="ic-h2 mt-4">Items you already own</h2>
      <p className="ic-soft -mt-4 max-w-[72ch]">
        Gold per power is what you give up by not selling the item. Sacrificing
        is permanent, so check that you do not need the item first.
      </p>
      <ItemsToSacrifice prices={prices} />
    </>
  );
}

interface PricesProps {
  prices?: LatestPriceEntry[];
}

function ItemsToBuy({ prices }: PricesProps) {
  const [minVolume, setMinVolume] = useState(DEFAULT_VOLUME);
  const items = useMemo(
    () =>
      prices &&
      getRitualBuyRows(prices).filter(({ volume }) => volume >= minVolume),
    [prices, minVolume]
  );
  return (
    <MarketTable
      items={items}
      columns={BUY_COLUMNS}
      defaultSort={{ key: "goldPerPower", dir: "asc" }}
      views={<MarketViews current="ritual" />}
      options={
        <Select
          id="ritual-volume"
          label="Number for sale"
          isLabelHidden
          options={VOLUME_OPTIONS}
          value={minVolume}
          onChange={setMinVolume}
          className="ml-auto w-60"
        />
      }
    />
  );
}

function ItemsToSacrifice({ prices }: PricesProps) {
  const [trade, setTrade] = useState<Trade>("all");
  const items = useMemo(
    () =>
      // Without prices, buy offers would be left out
      prices &&
      getRitualSacrificeRows(prices, HAS_CLAN_BONUS, HAS_POTION).filter(
        ({ untradeable }) =>
          trade === "all" || untradeable === (trade === "untradeable")
      ),
    [prices, trade]
  );
  return (
    <MarketTable
      items={items}
      columns={SACRIFICE_COLUMNS}
      defaultSort={{ key: "goldPerPower", dir: "asc" }}
      options={
        <Select
          id="ritual-trade"
          label="Which items"
          isLabelHidden
          options={TRADE_OPTIONS}
          value={trade}
          onChange={setTrade}
          className="ml-auto w-44"
        />
      }
    />
  );
}
