// Listagem paginada, filtrada e ordenada pelo servidor (ver
// lib/server/find-page.ts). Devolve `sort` e `pagination` no formato que o
// DataTable e o Pagination já usam.
import { useEffect, useState } from "react";
import useSWR from "swr";

import { DEFAULT_PAGE_SIZE } from "@/hooks/use-pagination.ts";
import useSortableData from "@/hooks/use-sortable-data.ts";
import requestAPI, {
  type APIError,
  type RecordsPage,
} from "@/lib/client/api.ts";

const TYPING_DELAY_IN_MILLISECONDS = 300;
const NO_RECORDS: never[] = [];

function useDebouncedValue(value: string) {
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
// `Page`: o que a rota devolve; a auditoria soma um `summary` à página.
export default function usePagedRecords<
  Item,
  Page extends RecordsPage<Item> = RecordsPage<Item>,
>(
  endpoint: string,
  filters: Record<string, string | boolean | undefined>,
  { enabled }: { enabled: boolean },
) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const sort = useSortableData(NO_RECORDS);

  const filterQuery = useDebouncedValue(
    new URLSearchParams(
      Object.entries(filters).filter(
        ([, value]) => value !== undefined && value !== "",
        // O `URLSearchParams` converte os booleanos em texto.
      ) as [string, string][],
    ).toString(),
  );
  const query = new URLSearchParams(filterQuery);
  query.set("page", String(page));
  query.set("page_size", String(pageSize));
  if (sort.sortState) {
    query.set("sort", sort.sortState.key);
    query.set("direction", sort.sortState.direction);
  }

  const { data, error, isLoading, mutate } = useSWR<Page, APIError>(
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
    // O que a rota soma à página (`summary`, `years`) só existe depois da resposta.
    ...(data as Partial<Page>),
    records: data?.records ?? (NO_RECORDS as Item[]),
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
