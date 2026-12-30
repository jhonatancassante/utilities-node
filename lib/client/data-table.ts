// lib/client/data-table.ts
// O que as tabelas do site fazem (TanStack Table). Ver components/DataTable.
import {
  columnVisibilityFeature,
  createColumnHelper,
  createPaginatedRowModel,
  createSortedRowModel,
  metaHelper,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  tableFeatures,
  type ColumnDef,
  type RowData,
} from "@tanstack/react-table";

export const PAGE_SIZES = [10, 20, 50, 100, 200, 500];

export const FIRST_PAGE = { pageIndex: 0, pageSize: PAGE_SIZES[0]! };

// `className`: vai no título e nas células da coluna, como a largura ou `max-md:hidden`.
export const features = tableFeatures({
  columnMeta: metaHelper<{ className?: string }>(),
  columnVisibilityFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  paginatedRowModel: createPaginatedRowModel(),
  sortedRowModel: createSortedRowModel(),
});

export type DataTableFeatures = typeof features;

export type DataTableColumn<Item extends RowData> = ColumnDef<
  DataTableFeatures,
  Item
>;

// const column = createColumns<Item>();
// column.columns([column.accessor("campo", { header: "Título" })]);
export function createColumns<Item extends RowData>() {
  return createColumnHelper<DataTableFeatures, Item>();
}

// Ordem crescente: números pelo valor e o resto como texto em português, com as datas
// em ISO. Os vazios vêm primeiro.
export function compareValues(first: unknown, second: unknown) {
  if (typeof first === "number" && typeof second === "number") {
    return first - second;
  }
  return String(first ?? "").localeCompare(String(second ?? ""), "pt-BR", {
    numeric: true,
    sensitivity: "base",
  });
}

// As páginas que aparecem na paginação, até quatro seguidas, com a atual no meio.
export function getVisiblePages(currentPage: number, pageCount: number) {
  const first = Math.max(1, Math.min(currentPage - 2, pageCount - 3));
  const last = Math.min(pageCount, first + 3);
  return Array.from({ length: last - first + 1 }, (_, index) => first + index);
}
