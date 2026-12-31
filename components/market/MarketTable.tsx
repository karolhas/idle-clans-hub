"use client";

import type { ReactNode } from "react";
import { useTableData, type SortConfig } from "@/hooks/useTableData";
import {
  FaChevronLeft,
  FaChevronRight,
  FaInfoCircle,
  FaSearch,
  FaSort,
  FaSortDown,
  FaSortUp,
} from "react-icons/fa";
import { Tooltip } from "react-tooltip";
import ItemLink from "@/components/items/ItemLink";

const SEARCH_FIELDS: "name"[] = ["name"];

const formatNum = (n: number) =>
  new Intl.NumberFormat().format(Math.round(n));

export interface MarketColumn<T> {
  key: keyof T & string;
  label: string;
  /** Text color and weight of the cells. */
  className: string;
  /** Rounded number by default. */
  render?: (item: T) => ReactNode;
}

interface MarketTableProps<T> {
  /** Must be unique on the page. */
  id: string;
  hint: string;
  items: T[];
  columns: MarketColumn<T>[];
  defaultSort: SortConfig<T>;
  /** Shown next to the search box. */
  filter?: ReactNode;
}

interface MarketFilterProps<V extends string | number> {
  label: string;
  value: V;
  options: { value: V; label: string }[];
  onChange: (value: V) => void;
}

export function MarketFilter<V extends string | number>({
  label,
  value,
  options,
  onChange,
}: MarketFilterProps<V>) {
  return (
    <label className="flex items-center gap-2 text-sm text-gray-400">
      {label}
      <select
        value={value}
        onChange={(e) => {
          const option = options.find((o) => String(o.value) === e.target.value);
          if (option) onChange(option.value);
        }}
        className="px-2 py-1.5 bg-[#0a1f1f] border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-emerald-500/50 transition-colors"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function PercentBadge({ value }: { value: number }) {
  return (
    <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
      {value.toFixed(1)}%
    </span>
  );
}

export default function MarketTable<T extends { itemId: number; name: string }>({
  id,
  hint,
  items,
  columns,
  defaultSort,
  filter,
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
    totalItems,
  } = useTableData<T>(items, { searchFields: SEARCH_FIELDS, defaultSort });

  const header = ({ key, label }: MarketColumn<T>) => {
    const isActive = sort.key === key;
    const icon =
      !isActive || sort.dir === "none" ? (
        <FaSort className="opacity-20 group-hover:opacity-50" />
      ) : sort.dir === "asc" ? (
        <FaSortUp className="text-emerald-400" />
      ) : (
        <FaSortDown className="text-emerald-400" />
      );

    const cycle = () => {
      setSort((s) => {
        if (s.key !== key) return { key, dir: "desc" };
        if (s.dir === "desc") return { key, dir: "asc" };
        if (s.dir === "asc") return { key: null, dir: "none" };
        return { key, dir: "desc" };
      });
    };

    return (
      <th
        key={key}
        className="px-4 py-3 cursor-pointer text-xs font-medium text-gray-400 uppercase tracking-wider hover:bg-white/5 transition-colors group select-none text-right"
        onClick={cycle}
      >
        <div className="flex items-center gap-2 justify-end">
          {label}
          {icon}
        </div>
      </th>
    );
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl shadow-xl backdrop-blur-xl overflow-hidden flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-white/5 flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="flex items-center gap-2 text-gray-400 text-sm">
          <FaInfoCircle
            className="text-emerald-400/80 cursor-pointer hover:text-emerald-300 transition-colors"
            data-tooltip-id={id}
            data-tooltip-content={hint}
          />
          <span>{totalItems} items</span>
          <Tooltip
            id={id}
            style={{
              backgroundColor: "#064e3b",
              color: "#fff",
              borderRadius: "8px",
            }}
          />
        </div>

        <div className="w-full sm:w-auto flex flex-col sm:flex-row items-center gap-4">
          {filter}
          <div className="relative w-full sm:w-auto">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search items..."
              className="w-full sm:w-48 pl-9 pr-3 py-1.5 bg-black/20 border border-white/10 rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500/50 transition-colors"
            />
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-xs" />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto flex-1">
        <table className="min-w-full whitespace-nowrap">
          <thead>
            <tr className="bg-black/20 border-b border-white/5">
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                Item Name
              </th>
              {columns.map(header)}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {pageItems.map((item) => (
              <tr
                key={item.itemId}
                className="hover:bg-white/5 transition-colors group"
              >
                <td className="px-4 py-3 text-sm text-emerald-100 font-medium">
                  <ItemLink itemId={item.itemId}>{item.name}</ItemLink>
                </td>
                {columns.map(({ key, className, render }) => (
                  <td
                    key={key}
                    className={`px-4 py-3 text-sm text-right ${className}`}
                  >
                    {render ? render(item) : formatNum(Number(item[key]))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="p-3 border-t border-white/5 flex items-center justify-center gap-4 bg-black/40">
          <button
            className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
          >
            <FaChevronLeft className="w-3 h-3" />
          </button>
          <span className="text-xs text-gray-500 font-medium">
            Page {page} of {totalPages}
          </span>
          <button
            className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
          >
            <FaChevronRight className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
}
