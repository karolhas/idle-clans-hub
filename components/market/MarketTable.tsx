"use client";

import type { ReactNode } from "react";
import ItemCell from "@/components/items/ItemCell";
import EmptyState from "@/components/ui/EmptyState";
import Pager from "@/components/ui/Pager";
import SearchField from "@/components/ui/SearchField";
import Skeleton from "@/components/ui/Skeleton";
import SortButton from "@/components/ui/SortButton";
import { useTableData, type SortConfig } from "@/hooks/useTableData";
import { formatNumber } from "@/utils/format";
import { getItem } from "@/utils/gamedata/items";
import { getCategoryLabel } from "@/utils/items/itemCategories";

const SEARCH_FIELDS: "name"[] = ["name"];

export interface MarketColumn<T> {
  key: keyof T & string;
  label: string;
  /** Colour and weight of the cells. */
  className?: string;
  /** Rounded number by default. */
  render?: (item: T) => ReactNode;
  /** Also shown on a phone, where only the most important columns fit. */
  isMain?: boolean;
}

interface MarketTableProps<T> {
  /** Undefined until prices load. */
  items?: T[];
  columns: MarketColumn<T>[];
  defaultSort: SortConfig<T>;
  /** Shown before the filter field. */
  views?: ReactNode;
  /** Shown after the filter field. */
  options?: ReactNode;
}

/** Items of the market with sorting, a filter and pages. */
export default function MarketTable<
  T extends { itemId: number; name: string },
>({
  items,
  columns,
  defaultSort,
  views,
  options,
}: MarketTableProps<T>) {
  const {
    query,
    setQuery,
    page,
    setPage,
    sort,
    setSort,
    pageItems,
    totalPages,
  } = useTableData<T>(items ?? [], { searchFields: SEARCH_FIELDS, defaultSort });

  const toggleSort = (key: keyof T) =>
    setSort({ key, dir: sort.key === key && sort.dir === "desc" ? "asc" : "desc" });

  return (
    <>
      <div className="ic-toolbar">
        {views}
        <SearchField label="Filter items" value={query} onChange={setQuery} />
        {options}
      </div>

      {!items && <Skeleton label="Loading market prices" height={480} />}
      {items && pageItems.length === 0 && (
        <EmptyState
          title={query ? "No items match the filter." : "No items right now."}
        >
          Prices change all the time, so it is worth checking again later.
        </EmptyState>
      )}
      {pageItems.length > 0 && (
        <section className="ic-panel ic-panel-table">
          <table className="ic-table ic-fit">
            <thead>
              <tr>
                <th scope="col">Item</th>
                {columns.map(({ key, label, isMain }) => {
                  const direction =
                    sort.key === key && sort.dir !== "none" ? sort.dir : null;
                  return (
                    <th
                      key={key}
                      scope="col"
                      aria-sort={
                        direction
                          ? (`${direction}ending` as const)
                          : undefined
                      }
                      className={`r ${isMain ? "" : "ic-hide-sm"}`}
                    >
                      <SortButton
                        direction={direction}
                        onClick={() => toggleSort(key)}
                      >
                        {label}
                      </SortButton>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {pageItems.map((item) => (
                <tr key={item.itemId}>
                  <th scope="row">
                    <ItemCell
                      itemId={item.itemId}
                      name={item.name}
                      note={getCategoryLabel(getItem(item.itemId)?.category)}
                    />
                  </th>
                  {columns.map(({ key, className = "", render, isMain }) => (
                    <td
                      key={key}
                      className={`r ${className} ${isMain ? "" : "ic-hide-sm"}`}
                    >
                      {render ? render(item) : formatNumber(Number(item[key]))}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <Pager page={page} totalPages={totalPages} onChange={setPage} />
        </section>
      )}
    </>
  );
}
