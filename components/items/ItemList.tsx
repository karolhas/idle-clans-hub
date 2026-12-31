"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { FaSearch } from "react-icons/fa";
import { useLatestPricesQuery } from "@/hooks/queries/useMarketPricesQuery";
import { getItemSlug, getPageItems } from "@/utils/items/itemPages";
import { formatGoldPrice } from "@/utils/items/priceChart";
import ItemIcon from "./ItemIcon";

export default function ItemList() {
  const [query, setQuery] = useState("");
  const { data: prices, error } = useLatestPricesQuery();
  const lowestPrices = useMemo(
    () =>
      new Map(prices?.map((entry) => [entry.itemId, entry.lowestSellPrice])),
    [prices]
  );

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const items = getPageItems().filter(({ name }) =>
    words.every((word) => name.toLowerCase().includes(word))
  );

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
        <div className="relative w-full sm:w-80">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search items..."
            aria-label="Search items"
            className="w-full pl-10 pr-3 py-2.5 bg-black/20 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500/50 transition-colors"
          />
          <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 text-sm" />
        </div>
        <p className="text-sm text-gray-400">
          {items.length} items. Prices are the lowest sell offers.
        </p>
      </div>

      {error && <p className="mb-6 text-sm text-red-400">{error.message}</p>}
      {items.length === 0 && (
        <p className="py-12 text-center text-gray-400">No item has this name.</p>
      )}

      <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {items.map((item) => {
          const price = lowestPrices.get(item.id);
          return (
            <li key={item.id}>
              <Link
                href={`/items/${getItemSlug(item)}`}
                prefetch={false}
                className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm hover:bg-white/10 hover:border-emerald-500/40 transition-colors"
              >
                <ItemIcon item={item} />
                <span className="flex-1 min-w-0 text-white font-medium">
                  {item.name}
                </span>
                <span className="text-gray-300">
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
