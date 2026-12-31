"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import EmptyState from "@/components/ui/EmptyState";
import SearchField from "@/components/ui/SearchField";
import Select from "@/components/ui/Select";
import { useLatestPricesQuery } from "@/hooks/queries/useMarketPricesQuery";
import type { ItemCategory } from "@/utils/gamedata/items";
import { ITEM_CATEGORIES } from "@/utils/items/itemCategories";
import { getItemSlug, getPageItems } from "@/utils/items/itemPages";
import { formatGoldPrice } from "@/utils/items/priceChart";
import ItemIcon from "./ItemIcon";

const CATEGORY_OPTIONS: { value: ItemCategory | "all"; label: string }[] = [
  { value: "all", label: "All kinds of items" },
  ...ITEM_CATEGORIES,
];

export default function ItemList() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ItemCategory | "all">("all");
  const { data: prices, error } = useLatestPricesQuery();
  const lowestPrices = useMemo(
    () =>
      new Map(prices?.map((entry) => [entry.itemId, entry.lowestSellPrice])),
    [prices]
  );

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const items = getPageItems().filter(
    (item) =>
      (category === "all" || item.category === category) &&
      words.every((word) => item.name.toLowerCase().includes(word))
  );

  return (
    <>
      <div className="ic-toolbar">
        <SearchField label="Search items" value={query} onChange={setQuery} />
        <Select
          id="item-category"
          label="Category"
          isLabelHidden
          options={CATEGORY_OPTIONS}
          value={category}
          onChange={setCategory}
          className="w-60"
        />
        <p className="ic-small ic-muted ml-auto">
          {items.length} items. Prices are the lowest sell offers.
        </p>
      </div>

      {error && <p className="ic-loss">{error.message}</p>}
      {items.length === 0 && <EmptyState title="No items match." />}

      <ul className="ic-itemgrid">
        {items.map((item) => {
          const price = lowestPrices.get(item.id);
          return (
            <li key={item.id}>
              <Link
                href={`/items/${getItemSlug(item)}`}
                prefetch={false}
                className="ic-itemcard"
              >
                <ItemIcon item={item} />
                <span className="ic-strong min-w-0 flex-1 leading-5">
                  {item.name}
                </span>
                <span className="ic-num ic-soft">
                  {price ? formatGoldPrice(price) : "—"}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
