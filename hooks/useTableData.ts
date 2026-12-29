"use client";

import { useMemo, useState } from "react";

export interface SortConfig<T> {
  key: keyof T | null;
  dir: "none" | "asc" | "desc";
}

interface UseTableDataConfig<T> {
  searchFields: (keyof T)[];
  defaultSort?: SortConfig<T>;
  pageSize?: number;
}

export function useTableData<T>(items: T[], config: UseTableDataConfig<T>) {
  const {
    searchFields,
    defaultSort = { key: null, dir: "none" },
    pageSize = 20,
  } = config;

  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<SortConfig<T>>(defaultSort);

  const filteredItems = useMemo(() => {
    let result = items;

    if (query.trim()) {
      const lowerQuery = query.trim().toLowerCase();
      result = result.filter((item) =>
        searchFields.some((field) => {
          const val = item[field];
          return String(val).toLowerCase().includes(lowerQuery);
        })
      );
    }

    const { key } = sort;
    if (key && sort.dir !== "none") {
      result = [...result].sort((a, b) => {
        const valA = a[key];
        const valB = b[key];
        const dir = sort.dir === "asc" ? 1 : -1;

        if (valA === valB) return 0;
        if (valA === null || valA === undefined) return 1; // nulls last
        if (valB === null || valB === undefined) return -1;

        if (typeof valA === "string" && typeof valB === "string") {
          return valA.localeCompare(valB) * dir;
        }

        if (typeof valA === "number" && typeof valB === "number") {
          return (valA - valB) * dir;
        }

        return 0;
      });
    }

    return result;
  }, [items, query, sort, searchFields]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));

  // Ensure page is valid
  const currentPage = Math.min(Math.max(1, page), totalPages);

  const start = (currentPage - 1) * pageSize;
  const end = start + pageSize;
  const pageItems = filteredItems.slice(start, end);

  const changeQuery = (newQuery: string) => {
    setQuery(newQuery);
    setPage(1);
  };

  return {
    query,
    setQuery: changeQuery,
    page: currentPage,
    setPage,
    sort,
    setSort,
    pageItems,
    totalPages,
    totalItems: filteredItems.length,
  };
}
