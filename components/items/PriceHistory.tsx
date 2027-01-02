"use client";

import { useState } from "react";
import Panel from "@/components/ui/Panel";
import Segmented from "@/components/ui/Segmented";
import { useItemPriceHistoryQuery } from "@/hooks/queries/useItemMarketQuery";
import type { PricePeriod, PricePoint } from "@/types/itemMarket.types";
import { formatGoldPrice, formatPointTime } from "@/utils/items/priceChart";
import { PICTURES } from "@/utils/pictures";
import PriceChart from "./PriceChart";

const PERIODS: { value: PricePeriod; label: string }[] = [
  { value: "1d", label: "24 hours" },
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
  { value: "1y", label: "1 year" },
];

export default function PriceHistory({
  itemId,
  name,
}: {
  itemId: number;
  name: string;
}) {
  const [period, setPeriod] = useState<PricePeriod>("30d");
  const { data, error, isPlaceholderData } = useItemPriceHistoryQuery(itemId, period);

  return (
    <Panel
      title="Price history"
      picture={PICTURES.gold}
      action={
        <Segmented
          label="Period"
          options={PERIODS}
          value={period}
          onChange={setPeriod}
        />
      }
    >
      <div
        className={`min-h-[360px] transition-opacity ${
          isPlaceholderData && !error ? "opacity-50" : ""
        }`}
      >
        {error ? (
          <Message>{error.message}</Message>
        ) : !data ? (
          <Message>Loading prices...</Message>
        ) : data.points.length === 0 ? (
          <Message>Nobody sold this item in this period.</Message>
        ) : (
          <>
            <p className="ic-small ic-muted mb-1">Average price in gold</p>
            {/* A new chart for each period, so that no old point stays selected */}
            <PriceChart
              key={data.period}
              points={data.points}
              period={data.period}
              label={`${name}: average price and items sold`}
            />
            <HistoryTable points={data.points} period={data.period} />
          </>
        )}
      </div>
    </Panel>
  );
}

function Message({ children }: { children: string }) {
  return <p className="ic-soft py-32 text-center">{children}</p>;
}

function HistoryTable({
  points,
  period,
}: {
  points: PricePoint[];
  period: PricePeriod;
}) {
  return (
    <details className="mt-4">
      <summary className="ic-link inline-block cursor-pointer">
        Show as a table
      </summary>
      <div className="mt-3 max-h-80 overflow-auto">
        <table className="ic-table ic-flush ic-dense whitespace-nowrap">
          <thead>
            <tr>
              <th scope="col">Time</th>
              {["Average", "Lowest", "Highest", "Items sold"].map((name) => (
                <th key={name} scope="col" className="r">
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {points.toReversed().map((point) => (
              <tr key={point.time}>
                <td className="ic-soft">{formatPointTime(point.time, period)}</td>
                <td className="r ic-strong">{formatGoldPrice(point.average)}</td>
                <td className="r ic-soft">{formatGoldPrice(point.low)}</td>
                <td className="r ic-soft">{formatGoldPrice(point.high)}</td>
                <td className="r ic-soft">{formatGoldPrice(point.volume)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
