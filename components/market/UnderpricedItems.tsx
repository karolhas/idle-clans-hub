"use client";

import { useMemo, useState } from "react";
import { TbTrendingDown } from "react-icons/tb";
import Toggle from "@/components/ui/Toggle";
import { useLatestPricesQuery } from "@/hooks/queries/useMarketPricesQuery";
import type { UnderpricedRow } from "@/types/market.types";
import { getUnderpricedRows } from "@/utils/market";
import MarketTable, { type MarketColumn } from "./MarketTable";
import MarketViews from "./MarketViews";

/** A single item is often gone before the player gets there. */
const MIN_FOR_SALE = 3;

const COLUMNS: MarketColumn<UnderpricedRow>[] = [
  {
    key: "currentPrice",
    label: "Lowest price",
    className: "ic-strong",
    isMain: true,
  },
  { key: "averagePrice1d", label: "Daily average", className: "ic-soft" },
  {
    key: "discount",
    label: "Below average",
    isMain: true,
    render: ({ discount }) => (
      <span className="ic-delta ic-gain">
        <TbTrendingDown size={16} />
        {discount.toFixed(1)}%
      </span>
    ),
  },
  { key: "priceDiff", label: "Saved per item" },
  { key: "volume", label: "For sale", className: "ic-soft" },
];

export default function UnderpricedItems() {
  const [hidesSmall, setHidesSmall] = useState(true);
  const { data: prices } = useLatestPricesQuery();
  const items = useMemo(
    () =>
      prices &&
      getUnderpricedRows(prices).filter(
        ({ volume }) => (volume ?? 0) >= (hidesSmall ? MIN_FOR_SALE : 1)
      ),
    [prices, hidesSmall]
  );

  return (
    <MarketTable
      items={items}
      columns={COLUMNS}
      defaultSort={{ key: "discount", dir: "desc" }}
      views={<MarketViews current="deals" />}
      options={
        <Toggle
          label={`Hide deals under ${MIN_FOR_SALE} items`}
          isOn={hidesSmall}
          onChange={setHidesSmall}
          className="ml-auto"
        />
      }
    />
  );
}
