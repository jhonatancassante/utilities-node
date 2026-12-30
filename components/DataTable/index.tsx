"use client";

import { useId, useState, type MouseEvent, type ReactNode } from "react";
import {
  useTable,
  type RowData,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table";
import { cn } from "cn";

import { Checkbox } from "@/components/ui/checkbox";
import { Empty, EmptyDescription } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type usePagedRecords from "@/hooks/use-paged-records.ts";
import {
  compareValues,
  features,
  FIRST_PAGE,
  type DataTableColumn,
} from "@/lib/client/data-table.ts";
import ColumnHeader from "./ColumnHeader.tsx";
import ColumnsMenu from "./ColumnsMenu.tsx";
import TablePagination from "./TablePagination.tsx";

type DataTableProps<Item extends RowData> = {
  // Também é o nome da tabela para o leitor de tela.
  title: string;
  columns: DataTableColumn<Item>[];
  getRowId?: (record: Item) => string;
  emptyMessage?: string;
  // `SearchField` e `FilterSelect`, acima da tabela.
  filters?: ReactNode;
  // Liga a coluna de seleção. Recebe os ids marcados, de todas as páginas, e devolve os
  // botões do que fazer com eles. `names` são os nomes de `getRowLabel`, na mesma ordem.
  renderSelection?: (
    ids: string[],
    clear: () => void,
    names: string[],
  ) => ReactNode;
  // O nome da linha para o leitor de tela, na caixa de seleção, e em `names`.
  getRowLabel?: (record: Item) => string;
  // Atalho do mouse para o que um botão da linha também faz.
  onRowClick?: (record: Item) => void;
  // Para os registros editados na própria tabela: a mudança não volta à primeira página.
  keepPage?: boolean;
  // Um dos dois: a listagem do servidor ou os registros já carregados.
  server?: ReturnType<typeof usePagedRecords<Item>>;
  records?: Item[];
  isLoading?: boolean;
  hasError?: boolean;
};

const NO_RECORDS: never[] = [];
const SKELETON_ROWS = [1, 2, 3, 4, 5];

const getDefaultRowId = (record: RowData) =>
  String((record as { id: string | number }).id);

// Tabela com ordenação, páginas e escolha de colunas. Com `records`, tudo acontece no
// navegador; com `server` (`usePagedRecords`), no banco. As colunas vêm de
// `createColumns` (lib/client/data-table.ts); a de id "actions" fica presa à direita.
function DataTable<Item extends RowData>({
  title,
  columns,
  getRowId = getDefaultRowId,
  emptyMessage = "Nenhum registro encontrado.",
  filters,
  renderSelection,
  getRowLabel,
  onRowClick,
  keepPage = false,
  server,
  records = server?.records ?? NO_RECORDS,
  isLoading = server?.isLoading ?? false,
  hasError = Boolean(server?.error),
}: DataTableProps<Item>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [pagination, setPagination] = useState(FIRST_PAGE);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  // De todas as páginas em que algo foi marcado: a linha some ao pesquisar.
  const [rowNames, setRowNames] = useState<Record<string, string>>({});

  const headingId = useId();

  const selectedIds = Object.keys(rowSelection);

  const table = useTable({
    features,
    data: records,
    columns,
    getRowId,
    defaultColumn: {
      cell: ({ getValue }) => (getValue() ?? "—") as ReactNode,
      sortDescFirst: false,
      sortFn: (first, second, id) =>
        compareValues(first.getValue(id), second.getValue(id)),
    },
    state: {
      sorting: server?.sorting ?? sorting,
      pagination: server?.pagination ?? pagination,
      rowSelection,
    },
    onSortingChange: server?.setSorting ?? setSorting,
    onPaginationChange: server?.setPagination ?? setPagination,
    onRowSelectionChange: (updater) => {
      setRowSelection(updater);
      setRowNames((current) => ({
        ...current,
        ...Object.fromEntries(
          table
            .getRowModel()
            .rows.map(({ id, original }) => [
              id,
              getRowLabel?.(original) ?? id,
            ]),
        ),
      }));
    },
    manualSorting: Boolean(server),
    manualPagination: Boolean(server),
    rowCount: server?.total,
    // O padrão da biblioteca: volta à primeira página só no que ela mesma pagina.
    autoResetPageIndex: !server && !keepPage,
  });

  // Depois de um erro, as linhas que ficaram são da consulta anterior.
  const rows = hasError ? [] : table.getRowModel().rows;
  const total = server?.total ?? records.length;
  const [sort] = table.state.sorting;
  const sortedColumn = sort && table.getColumn(sort.id);

  function clearSelection() {
    setRowSelection({});
    // Os botões somem com a seleção: sem isto, o foco voltaria ao começo da página.
    document.getElementById(headingId)?.focus({ preventScroll: true });
  }

  function handleRowClick(event: MouseEvent, record: Item) {
    // Nem perto de um botão ou da caixa de seleção: o clique que erra por pouco não abre.
    if (
      !(event.target as Element).closest("td:has(a, button, [role=checkbox])")
    ) {
      onRowClick!(record);
    }
  }

  return (
    <section aria-labelledby={headingId}>
      {filters && (
        <div className="mb-5 flex gap-4 max-md:flex-col">{filters}</div>
      )}
      <div className="mb-3 flex min-h-8 flex-wrap items-center gap-x-4 gap-y-2">
        <h2 id={headingId} tabIndex={-1} className="text-lg">
          {title}
        </h2>
        <span className="text-sm text-muted-foreground" role="status">
          {selectedIds.length > 0
            ? `${selectedIds.length} selecionado(s), ${total} registro(s)`
            : isLoading
              ? "Carregando..."
              : !hasError && `${total} registro(s)`}
        </span>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {selectedIds.length > 0 &&
            renderSelection?.(
              selectedIds,
              clearSelection,
              selectedIds.map((id) => rowNames[id]!),
            )}
          <ColumnsMenu table={table} />
        </div>
      </div>

      <div className="overflow-hidden rounded-md border">
        <Table>
          <TableCaption className="sr-only">{title}</TableCaption>
          <TableHeader className="bg-muted">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {renderSelection && (
                  // A folga à direita separa o toque da caixa do botão de ordenar.
                  <TableHead className="w-0 pl-4 has-[[role=checkbox]]:pr-2">
                    <Checkbox
                      aria-label="Selecionar todos desta página"
                      checked={table.getIsAllPageRowsSelected()}
                      indeterminate={table.getIsSomePageRowsSelected()}
                      onCheckedChange={(checked) =>
                        table.toggleAllPageRowsSelected(checked)
                      }
                    />
                  </TableHead>
                )}
                {headerGroup.headers.map(({ id, column }) => {
                  const direction = column.getIsSorted();
                  return (
                    <TableHead
                      key={id}
                      className={cn(
                        "first:pl-4",
                        id === "actions" && "sticky right-0 bg-muted",
                        column.columnDef.meta?.className,
                      )}
                      aria-sort={direction ? `${direction}ending` : undefined}
                    >
                      <ColumnHeader column={column} />
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading &&
              SKELETON_ROWS.map((row) => (
                <TableRow key={row}>
                  {renderSelection && (
                    <TableCell className="pl-4">
                      <Skeleton className="size-4" />
                    </TableCell>
                  )}
                  {table.getVisibleLeafColumns().map(({ id, columnDef }) => (
                    <TableCell
                      key={id}
                      className={cn("first:pl-4", columnDef.meta?.className)}
                    >
                      <Skeleton className="h-5" />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            {rows.map((row) => (
              <TableRow
                key={row.id}
                data-state={row.getIsSelected() ? "selected" : undefined}
                className={onRowClick && "cursor-pointer"}
                onClick={
                  onRowClick && ((event) => handleRowClick(event, row.original))
                }
              >
                {renderSelection && (
                  <TableCell className="pl-4">
                    <Checkbox
                      aria-label={`Selecionar ${getRowLabel?.(row.original) ?? `a linha ${row.index + 1}`}`}
                      checked={row.getIsSelected()}
                      onCheckedChange={(checked) => row.toggleSelected(checked)}
                    />
                  </TableCell>
                )}
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn(
                      "first:pl-4",
                      cell.column.id === "actions" &&
                        "sticky right-0 w-0 bg-card in-data-[state=selected]:bg-muted",
                      cell.column.columnDef.meta?.className,
                    )}
                  >
                    <table.FlexRender cell={cell} />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {!isLoading && rows.length === 0 && (
          <Empty role="status">
            <EmptyDescription>
              {hasError
                ? "Não foi possível carregar os registros."
                : emptyMessage}
            </EmptyDescription>
          </Empty>
        )}
      </div>
      <span className="sr-only" role="status">
        {sort &&
          `Ordenado por ${String(sortedColumn?.columnDef.header)}, ordem ${sort.desc ? "decrescente" : "crescente"}.`}
      </span>
      {/* Com erro, é por aqui que se tenta de novo. */}
      {records.length > 0 && <TablePagination title={title} table={table} />}
    </section>
  );
}

export default DataTable;
