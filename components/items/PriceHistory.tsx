"use client";

import { useState } from "react";
import { useItemPriceHistoryQuery } from "@/hooks/queries/useItemMarketQuery";
import type { PricePeriod, PricePoint } from "@/types/itemMarket.types";
import { formatGoldPrice, formatPointTime } from "@/utils/items/priceChart";
import Panel from "./Panel";
import PriceChart from "./PriceChart";

const PERIODS: { id: PricePeriod; label: string }[] = [
  { id: "1d", label: "24 hours" },
  { id: "7d", label: "7 days" },
  { id: "30d", label: "30 days" },
  { id: "1y", label: "1 year" },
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
    <Panel title="Price history">
      <div
        role="group"
        aria-label="Period"
        className="flex flex-wrap gap-2 mb-5"
      >
        {PERIODS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={period === id}
            onClick={() => setPeriod(id)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
              period === id
                ? "bg-emerald-600/90 border-emerald-500/50 text-white"
                : "bg-white/5 border-white/10 text-gray-300 hover:text-white hover:bg-white/10"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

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
            <p className="text-xs text-gray-400 mb-1">Average price in gold</p>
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
  return <p className="py-32 text-center text-gray-400">{children}</p>;
}

function HistoryTable({
  points,
  period,
}: {
  points: PricePoint[];
  period: PricePeriod;
}) {
  return (
    <details className="mt-4 text-sm">
      <summary className="cursor-pointer text-emerald-400 hover:text-emerald-300">
        Show as a table
      </summary>
      <div className="mt-3 max-h-80 overflow-auto custom-scrollbar">
        <table className="w-full whitespace-nowrap">
          <thead>
            <tr className="text-xs text-gray-400 text-right">
              <th className="py-2 pr-3 font-medium text-left">Time</th>
              <th className="py-2 px-3 font-medium">Average</th>
              <th className="py-2 px-3 font-medium">Lowest</th>
              <th className="py-2 px-3 font-medium">Highest</th>
              <th className="py-2 px-3 font-medium">Items sold</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-right">
            {[...points].reverse().map((point) => (
              <tr key={point.time}>
                <td className="py-1.5 pr-3 text-left text-gray-300">
                  {formatPointTime(point.time, period)}
                </td>
                <td className="px-3 text-white">{formatGoldPrice(point.average)}</td>
                <td className="px-3 text-gray-300">{formatGoldPrice(point.low)}</td>
                <td className="px-3 text-gray-300">{formatGoldPrice(point.high)}</td>
                <td className="px-3 text-gray-300">{formatGoldPrice(point.volume)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
