// Listagem paginada, filtrada e ordenada pelo servidor (ver
// lib/server/find-page.js). Devolve `sort` e `pagination` no formato que o
// DataTable e o Pagination já usam.
import { useEffect, useState } from "react";
import useSWR from "swr";

import { DEFAULT_PAGE_SIZE } from "@/hooks/use-pagination.js";
import useSortableData from "@/hooks/use-sortable-data.js";
import requestAPI from "@/lib/client/api.js";

const TYPING_DELAY_IN_MILLISECONDS = 300;
const NO_RECORDS = [];

function useDebouncedValue(value) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timeoutId = setTimeout(
      () => setDebounced(value),
      TYPING_DELAY_IN_MILLISECONDS,
    );
    return () => clearTimeout(timeoutId);
  }, [value]);
  return debounced;
}

// `filters`: parâmetros da URL; os vazios (undefined ou "") não são enviados.
export default function usePagedRecords(endpoint, filters, { enabled }) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const sort = useSortableData(NO_RECORDS);

  const filterQuery = useDebouncedValue(
    new URLSearchParams(
      Object.entries(filters).filter(
        ([, value]) => value !== undefined && value !== "",
      ),
    ).toString(),
  );
  const query = new URLSearchParams(filterQuery);
  query.set("page", page);
  query.set("page_size", pageSize);
  if (sort.sortState) {
    query.set("sort", sort.sortState.key);
    query.set("direction", sort.sortState.direction);
  }

  const { data, error, isLoading, mutate } = useSWR(
    enabled ? `${endpoint}?${query}` : null,
    requestAPI,
    {
      keepPreviousData: true,
      revalidateOnFocus: false,
      shouldRetryOnError: false,
    },
  );
  const total = data?.total ?? 0;

  return {
    ...data,
    records: data?.records ?? NO_RECORDS,
    total,
    error,
    isLoading: !error && (!data || (isLoading && total === 0)),
    reload: () => mutate(),
    sort,
    pagination: {
      currentPage: data?.page ?? 1,
      pageCount: Math.max(1, Math.ceil(total / pageSize)),
      pageSize,
      setPage,
      setPageSize,
      resetPage: () => setPage(1),
    },
  };
}
