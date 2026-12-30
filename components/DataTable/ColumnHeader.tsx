// components/DataTable/ColumnHeader.tsx
// Título da coluna, com o menu de ordenar.
import type { Column, RowData } from "@tanstack/react-table";
import { ArrowDownIcon, ArrowUpIcon, ChevronsUpDownIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { DataTableFeatures } from "@/lib/client/data-table.ts";

const SORT_ICONS = {
  asc: ArrowUpIcon,
  desc: ArrowDownIcon,
  none: ChevronsUpDownIcon,
};

function ColumnHeader<Item extends RowData>({
  column,
}: {
  column: Column<DataTableFeatures, Item, unknown>;
}) {
  if (column.id === "actions") {
    return <span className="sr-only">Ações</span>;
  }

  const title = String(column.columnDef.header);
  const direction = column.getIsSorted();

  if (!column.getCanSort()) {
    return title;
  }

  const Icon = SORT_ICONS[direction || "none"];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="sm" className="-ml-2.5" />}
      >
        {title}
        <Icon className="text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-auto">
        <DropdownMenuItem onClick={() => column.toggleSorting(false)}>
          <ArrowUpIcon />
          Crescente
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => column.toggleSorting(true)}>
          <ArrowDownIcon />
          Decrescente
        </DropdownMenuItem>
        {direction && (
          <DropdownMenuItem onClick={() => column.clearSorting()}>
            <ChevronsUpDownIcon />
            Ordem original
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default ColumnHeader;
