// hooks/use-paged-records.ts
// Listagem paginada, filtrada e ordenada pelo servidor (ver
// lib/server/find-page.ts). O resultado vai inteiro para o `DataTable`, em `server`.
import { useEffect, useState } from "react";
import type { SortingState } from "@tanstack/react-table";
import useSWR from "swr";

import requestAPI, {
  type APIError,
  type RecordsPage,
} from "@/lib/client/api.ts";
import { FIRST_PAGE } from "@/lib/client/data-table.ts";
import { showError } from "@/lib/client/feedback.ts";

const TYPING_DELAY = 300;
const NO_RECORDS: never[] = [];

function useDebouncedValue(value: string) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timeoutId = setTimeout(() => setDebounced(value), TYPING_DELAY);
    return () => clearTimeout(timeoutId);
  }, [value]);
  return debounced;
}

// `initialFilters`: parâmetros da URL; os vazios ("") não são enviados.
// `Page`: o que a rota devolve; a auditoria soma um `summary` à página.
export default function usePagedRecords<
  Item,
  Page extends RecordsPage<Item> = RecordsPage<Item>,
>(
  endpoint: string,
  initialFilters: Record<string, string>,
  { enabled }: { enabled: boolean },
) {
  const [filters, setFilters] = useState(initialFilters);
  const [pagination, setPagination] = useState(FIRST_PAGE);
  const [sorting, setSorting] = useState<SortingState>([]);

  const filterQuery = useDebouncedValue(
    new URLSearchParams(
      Object.entries(filters).filter(([, value]) => value),
    ).toString(),
  );
  const query = new URLSearchParams(filterQuery);
  query.set("page", String(pagination.pageIndex + 1));
  query.set("page_size", String(pagination.pageSize));
  const [sort] = sorting;
  if (sort) {
    query.set("sort", sort.id);
    query.set("direction", sort.desc ? "desc" : "asc");
  }

  const { data, error, isLoading, mutate } = useSWR<Page, APIError>(
    enabled ? `${endpoint}?${query}` : null,
    (path: string) => requestAPI<Page>(path),
    {
      keepPreviousData: true,
      revalidateOnFocus: false,
      shouldRetryOnError: false,
      onError: showError,
    },
  );
  const total = data?.total ?? 0;

  // Pedir de novo a página ou a ordem que falhou não muda a chave do SWR: a busca
  // precisa ser repetida aqui.
  function retryingAfterError<Value>(setValue: (value: Value) => void) {
    return (value: Value) => {
      setValue(value);
      if (error) {
        mutate();
      }
    };
  }

  return {
    data,
    records: data?.records ?? NO_RECORDS,
    total,
    error,
    isLoading: !error && (!data || (isLoading && total === 0)),
    reload: () => mutate(),
    filters,
    setFilter(name: string, value: string) {
      setFilters((current) => ({ ...current, [name]: value }));
      setPagination((current) => ({ ...current, pageIndex: 0 }));
    },
    sorting,
    setSorting: retryingAfterError(setSorting),
    // A API volta para a última página existente quando a pedida não existe mais.
    pagination: {
      ...pagination,
      pageIndex: data ? data.page - 1 : pagination.pageIndex,
    },
    setPagination: retryingAfterError(setPagination),
  };
}
