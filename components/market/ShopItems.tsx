"use client";

import { useMemo, useState } from "react";
import Select from "@/components/ui/Select";
import Toggle from "@/components/ui/Toggle";
import { useLatestPricesQuery } from "@/hooks/queries/useMarketPricesQuery";
import type { ProfitableRow } from "@/types/market.types";
import { formatNumber } from "@/utils/format";
import { getNegotiationPotionPrice, getProfitableRows } from "@/utils/market";
import MarketTable, { type MarketColumn } from "./MarketTable";
import MarketViews from "./MarketViews";

type RowWithTotal = ProfitableRow & { totalProfit: number };
type PotionCost = "market" | "own";

const COLUMNS: MarketColumn<RowWithTotal>[] = [
  { key: "currentPrice", label: "Lowest price", isMain: true },
  { key: "gameSell", label: "Game pays", className: "ic-soft" },
  {
    key: "profitEach",
    label: "Profit per item",
    className: "ic-gain ic-strong",
    isMain: true,
  },
  { key: "volume", label: "For sale", className: "ic-soft" },
  { key: "totalProfit", label: "Total profit", className: "ic-strong" },
  {
    key: "profitPercent",
    label: "Profit",
    render: ({ profitPercent }) => `${profitPercent.toFixed(1)}%`,
  },
];

/** Items to buy from players and sell to the game for more. */
export default function ShopItems() {
  const [hasClanBonus, setHasClanBonus] = useState(true);
  const [hasPotion, setHasPotion] = useState(false);
  const [costSource, setCostSource] = useState<PotionCost>("market");
  const [ownCost, setOwnCost] = useState("");
  const { data: prices } = useLatestPricesQuery();

  const marketCost = useMemo(
    () => getNegotiationPotionPrice(prices ?? []),
    [prices]
  );
  const chosenCost =
    costSource === "market" ? marketCost : Number.parseInt(ownCost, 10) || 0;
  const potionCost = hasPotion ? chosenCost : 0;

  const items = useMemo(
    () =>
      prices &&
      getProfitableRows(prices, hasClanBonus, hasPotion)
        .map((item) => ({
          ...item,
          totalProfit: item.profitEach * (item.volume ?? 0) - potionCost,
        }))
        .filter(({ totalProfit }) => totalProfit > 0),
    [prices, hasClanBonus, hasPotion, potionCost]
  );

  return (
    <MarketTable
      items={items}
      columns={COLUMNS}
      defaultSort={{ key: "profitPercent", dir: "desc" }}
      views={<MarketViews current="shop" />}
      options={
        <>
          <Toggle
            label="Clan bonus, +10%"
            isOn={hasClanBonus}
            onChange={setHasClanBonus}
          />
          <Toggle
            label="Potion of Negotiation, +5%"
            isOn={hasPotion}
            onChange={setHasPotion}
          />
          {hasPotion && (
            <>
              <Select
                id="potion-cost"
                label="Potion cost"
                isLabelHidden
                options={[
                  {
                    value: "market",
                    label: `Potion costs ${formatNumber(marketCost)}`,
                  },
                  { value: "own", label: "My potion cost" },
                ]}
                value={costSource}
                onChange={setCostSource}
                className="w-56"
              />
              {costSource === "own" && (
                <input
                  type="number"
                  min={0}
                  aria-label="My potion cost"
                  placeholder="Gold"
                  value={ownCost}
                  onChange={(event) => setOwnCost(event.target.value)}
                  className="ic-input !w-32"
                />
              )}
            </>
          )}
        </>
      }
    />
  );
}
