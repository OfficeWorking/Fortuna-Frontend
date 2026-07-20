import { useSearchParams } from "react-router-dom";
import { useCallback, useMemo } from "react";

export interface TableStateParams {
  page: number;
  limit: number;
  search: string;
  sortBy: string;
  sortOrder: "asc" | "desc" | "";
  filters: Record<string, string>;
}

export function useTableState(
  defaultLimit = 10,
  defaultSort?: { sortBy?: string; sortOrder?: "asc" | "desc" }
) {
  const [searchParams, setSearchParams] = useSearchParams();

  // Pull these out as primitives so the memo below isn't invalidated on every
  // render just because the caller passed a fresh `defaultSort` object literal.
  const defaultSortBy = defaultSort?.sortBy ?? "";
  const defaultSortOrder = defaultSort?.sortOrder ?? "desc";

  const state = useMemo((): TableStateParams => {
    const filters: Record<string, string> = {};
    searchParams.forEach((value, key) => {
      if (!["page", "limit", "search", "sortBy", "sortOrder"].includes(key)) {
        filters[key] = value;
      }
    });

    return {
      page: Number(searchParams.get("page")) || 1,
      limit: Number(searchParams.get("limit")) || defaultLimit,
      search: searchParams.get("search") || "",
      sortBy: searchParams.get("sortBy") || defaultSortBy,
      sortOrder: (searchParams.get("sortOrder") as "asc" | "desc") || defaultSortOrder,
      filters,
    };
  }, [searchParams, defaultLimit, defaultSortBy, defaultSortOrder]);

  const updateState = useCallback(
    (updates: Partial<TableStateParams>) => {
      setSearchParams((prev) => {
        const newParams = new URLSearchParams(prev);
        
        // Reset page to 1 when search or filters or sort changes
        if (updates.search !== undefined || updates.filters || updates.sortBy || updates.sortOrder) {
            newParams.set("page", "1");
        }

        if (updates.page !== undefined) {
          newParams.set("page", String(updates.page));
        }
        if (updates.limit !== undefined) {
          newParams.set("limit", String(updates.limit));
        }
        if (updates.search !== undefined) {
          if (updates.search) newParams.set("search", updates.search);
          else newParams.delete("search");
        }
        if (updates.sortBy !== undefined) {
          if (updates.sortBy) newParams.set("sortBy", updates.sortBy);
          else newParams.delete("sortBy");
        }
        if (updates.sortOrder !== undefined) {
          if (updates.sortOrder) newParams.set("sortOrder", updates.sortOrder);
          else newParams.delete("sortOrder");
        }
        if (updates.filters) {
          Object.entries(updates.filters).forEach(([key, value]) => {
            if (value) newParams.set(key, value);
            else newParams.delete(key);
          });
        }
        return newParams;
      });
    },
    [setSearchParams]
  );

  return { state, updateState };
}
