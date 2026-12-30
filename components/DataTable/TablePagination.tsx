// components/DataTable/TablePagination.tsx
import { useId, type ReactNode } from "react";
import type { ReactTable, RowData } from "@tanstack/react-table";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
} from "lucide-react";

import Hint from "@/components/Hint";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Label } from "@/components/ui/label";
import { Pagination } from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  getVisiblePages,
  PAGE_SIZES,
  type DataTableFeatures,
} from "@/lib/client/data-table.ts";

function TablePagination<Item extends RowData>({
  title,
  table,
}: {
  // O nome da tabela, para a página com mais de uma.
  title: string;
  table: ReactTable<DataTableFeatures, Item>;
}) {
  const id = useId();
  const { pageIndex, pageSize } = table.state.pagination;
  const pageCount = table.getPageCount();
  const canGoBack = table.getCanPreviousPage();
  const canGoForward = table.getCanNextPage();

  function renderArrow(
    label: string,
    icon: ReactNode,
    page: number,
    isEnabled: boolean,
  ) {
    return (
      <Hint label={label}>
        <Button
          variant="outline"
          size="icon-sm"
          aria-label={label}
          disabled={!isEnabled}
          focusableWhenDisabled
          onClick={() => table.setPageIndex(page)}
        >
          {icon}
        </Button>
      </Hint>
    );
  }

  return (
    <div className="mt-4 flex items-center justify-between gap-4 text-sm max-md:flex-col">
      <div className="flex items-center gap-2">
        <Label htmlFor={id}>Registros por página</Label>
        <Select
          value={pageSize}
          onValueChange={(size) => size && table.setPageSize(size)}
        >
          <SelectTrigger id={id} size="sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent side="top" className="min-w-20">
            <SelectGroup>
              {PAGE_SIZES.map((size) => (
                <SelectItem key={size} value={size}>
                  {size}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-4 max-sm:flex-col">
        <span className="text-muted-foreground" role="status">
          Página {pageIndex + 1} de {pageCount}
        </span>
        <Pagination className="w-auto" aria-label={`Paginação: ${title}`}>
          <ButtonGroup>
            {renderArrow("Primeira página", <ChevronsLeftIcon />, 0, canGoBack)}
            {renderArrow(
              "Página anterior",
              <ChevronLeftIcon />,
              pageIndex - 1,
              canGoBack,
            )}
            {getVisiblePages(pageIndex + 1, pageCount).map((page) => {
              const isCurrent = page === pageIndex + 1;
              return (
                <Button
                  key={page}
                  variant={isCurrent ? "default" : "outline"}
                  size="icon-sm"
                  aria-label={`Página ${page}`}
                  aria-current={isCurrent ? "page" : undefined}
                  onClick={() => table.setPageIndex(page - 1)}
                >
                  {page}
                </Button>
              );
            })}
            {renderArrow(
              "Próxima página",
              <ChevronRightIcon />,
              pageIndex + 1,
              canGoForward,
            )}
            {renderArrow(
              "Última página",
              <ChevronsRightIcon />,
              pageCount - 1,
              canGoForward,
            )}
          </ButtonGroup>
        </Pagination>
      </div>
    </div>
  );
}

export default TablePagination;
