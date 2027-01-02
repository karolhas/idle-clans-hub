"use client";

import { useMemo } from "react";
import ItemLink from "@/components/items/ItemLink";
import Panel from "@/components/ui/Panel";
import Pic from "@/components/ui/Pic";
import Skeleton from "@/components/ui/Skeleton";
import { useLatestPricesQuery } from "@/hooks/queries/useMarketPricesQuery";
import { getItemImage } from "@/utils/equipmentHelper";
import { formatNumber } from "@/utils/format";
import { getItem } from "@/utils/gamedata/items";
import { getUnderpricedRows } from "@/utils/market";
import { PICTURES } from "@/utils/pictures";
import PanelLink from "./PanelLink";

const ROWS = 5;
/** A single item is often a mistake or gone in a moment. */
const MIN_FOR_SALE = 3;

export default function BiggestSavings() {
  const { data: prices, error } = useLatestPricesQuery();
  const deals = useMemo(
    () =>
      getUnderpricedRows(prices ?? [])
        .filter(({ volume }) => (volume ?? 0) >= MIN_FOR_SALE)
        .sort((a, b) => b.priceDiff - a.priceDiff)
        .slice(0, ROWS),
    [prices]
  );

  return (
    <Panel
      title="Biggest savings right now"
      picture={PICTURES.deals}
      action={<PanelLink href="/market">All deals</PanelLink>}
    >
      {error && <p className="ic-loss">{error.message}</p>}
      {!error && !prices && <Skeleton label="Loading deals" height={320} />}
      {deals.length > 0 && (
        <table className="ic-table ic-flush">
          <thead>
            <tr>
              <th scope="col">Item</th>
              <th scope="col" className="r">
                Price
              </th>
              <th scope="col" className="r">
                Saved
              </th>
            </tr>
          </thead>
          <tbody>
            {deals.map(({ itemId, name, currentPrice, priceDiff }) => {
              const item = getItem(itemId);
              return (
                <tr key={itemId}>
                  <th scope="row">
                    <span className="ic-item">
                      {item && <Pic src={getItemImage(item)} size={32} />}
                      <span className="min-w-0 leading-5">
                        <ItemLink itemId={itemId}>{name}</ItemLink>
                      </span>
                    </span>
                  </th>
                  <td className="r ic-strong">{formatNumber(currentPrice)}</td>
                  <td className="r ic-gain ic-strong">
                    {formatNumber(priceDiff)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </Panel>
  );
}
