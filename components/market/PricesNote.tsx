"use client";

import Link from "next/link";
import { TbRefresh } from "react-icons/tb";
import { useLatestPricesQuery } from "@/hooks/queries/useMarketPricesQuery";

/** When the prices were loaded, and where to read more. */
export default function PricesNote() {
  const { dataUpdatedAt, isFetching, error, refetch } = useLatestPricesQuery();
  return (
    <div className="ic-small ic-muted flex flex-wrap items-center gap-x-4 gap-y-2">
      {error ? (
        <p role="alert" className="ic-loss">
          {error.message}
        </p>
      ) : (
        dataUpdatedAt > 0 && (
          <p>
            Prices loaded at{" "}
            {new Date(dataUpdatedAt).toLocaleTimeString("en-GB", {
              hour: "2-digit",
              minute: "2-digit",
            })}
            .
          </p>
        )
      )}
      <button
        type="button"
        disabled={isFetching}
        onClick={() => refetch()}
        className="ic-btn ic-btn-sm"
      >
        <TbRefresh size={16} />
        {isFetching ? "Loading" : "Load again"}
      </button>
      <p>
        More in the{" "}
        <Link href="/guides/how-to-use-market-analytics" className="ic-link">
          market guide
        </Link>
        .
      </p>
    </div>
  );
}
