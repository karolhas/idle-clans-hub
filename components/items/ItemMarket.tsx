"use client";

import { useItemOffersQuery } from "@/hooks/queries/useItemMarketQuery";
import type { PriceLevel } from "@/types/itemMarket.types";
import { formatGoldPrice } from "@/utils/items/priceChart";
import Panel from "./Panel";
import PriceHistory from "./PriceHistory";

/** Live prices of one item. */
export default function ItemMarket({
  itemId,
  name,
}: {
  itemId: number;
  name: string;
}) {
  const { data, error, isPending } = useItemOffersQuery(itemId);

  const tiles: { label: string; value?: number }[] = [
    { label: "Lowest sell offer", value: data?.sellOffers[0]?.price },
    { label: "Highest buy offer", value: data?.buyOffers[0]?.price },
    { label: "Average, 24 hours", value: data?.averagePrice1d },
    { label: "Average, 7 days", value: data?.averagePrice7d },
    { label: "Average, 30 days", value: data?.averagePrice30d },
  ];

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-6 py-4 rounded-xl">
          {error.message}
        </div>
      )}

      <dl
        className={`grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 ${
          isPending ? "animate-pulse" : ""
        }`}
      >
        {tiles.map(({ label, value }) => (
          // Averages are 0 when nothing was sold
          <Tile key={label} label={label} value={value || undefined} />
        ))}
        <Tile label="Sold in 24 hours" value={data?.volume1d} />
      </dl>

      <PriceHistory itemId={itemId} name={name} />

      <div className="grid md:grid-cols-2 gap-6">
        <Offers
          title="Sell offers"
          empty="Nobody is selling this item right now."
          offers={data?.sellOffers}
          isPending={isPending}
        />
        <Offers
          title="Buy offers"
          empty="Nobody is buying this item right now."
          offers={data?.buyOffers}
          isPending={isPending}
        />
      </div>
    </div>
  );
}

function Tile({ label, value }: { label: string; value?: number }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-4">
      <dt className="text-xs text-gray-400">{label}</dt>
      <dd className="mt-1 text-lg font-semibold text-white">
        {value === undefined ? "—" : formatGoldPrice(value)}
      </dd>
    </div>
  );
}

interface OffersProps {
  title: string;
  empty: string;
  offers?: PriceLevel[];
  isPending: boolean;
}

function Offers({ title, empty, offers, isPending }: OffersProps) {
  return (
    <Panel title={title}>
      {offers && offers.length > 0 ? (
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-gray-400">
              <th className="pb-2 text-left font-medium">Price</th>
              <th className="pb-2 text-right font-medium">Items</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {offers.map(({ price, volume }) => (
              <tr key={price}>
                <td className="py-1.5 text-white font-medium">
                  {formatGoldPrice(price)}
                </td>
                <td className="py-1.5 text-right text-gray-300">
                  {formatGoldPrice(volume)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="text-sm text-gray-400">
          {offers ? empty : isPending ? "Loading offers..." : "No data."}
        </p>
      )}
    </Panel>
  );
}
