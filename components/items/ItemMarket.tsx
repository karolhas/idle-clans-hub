"use client";

import EmptyState from "@/components/ui/EmptyState";
import Panel from "@/components/ui/Panel";
import { useItemOffersQuery } from "@/hooks/queries/useItemMarketQuery";
import type { PriceLevel } from "@/types/itemMarket.types";
import { formatGoldPrice } from "@/utils/items/priceChart";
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
    <>
      {error && <EmptyState title={error.message} isError />}

      <dl className={`ic-pricegrid ${isPending ? "animate-pulse" : ""}`}>
        {tiles.map(({ label, value }) => (
          // Averages are 0 when nothing was sold
          <Tile key={label} label={label} value={value || undefined} />
        ))}
        <Tile label="Sold in 24 hours" value={data?.volume1d} />
      </dl>

      <PriceHistory itemId={itemId} name={name} />

      <div className="ic-two">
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
    </>
  );
}

function Tile({ label, value }: { label: string; value?: number }) {
  return (
    <div>
      <dt className="ic-small ic-muted">{label}</dt>
      <dd className="ic-figure-sm mt-1">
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
  const getMessage = () => {
    if (offers) return empty;
    return isPending ? "Loading offers" : "No data.";
  };
  return (
    <Panel title={title}>
      {offers && offers.length > 0 ? (
        <table className="ic-table ic-flush ic-dense">
          <thead>
            <tr>
              <th scope="col">Price</th>
              <th scope="col" className="r">
                Items
              </th>
            </tr>
          </thead>
          <tbody>
            {offers.map(({ price, volume }) => (
              <tr key={price}>
                <td className="ic-strong ic-num">{formatGoldPrice(price)}</td>
                <td className="r ic-soft">{formatGoldPrice(volume)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="ic-soft">{getMessage()}</p>
      )}
    </Panel>
  );
}
