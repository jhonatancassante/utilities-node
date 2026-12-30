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
        // `scroll-m*`: o título que recebe o foco não fica atrás da coluna de ações nem
        // esconde a caixa de seleção.
        render={
          <Button
            variant="ghost"
            size="sm"
            className="-ml-2.5 scroll-mr-24 scroll-ml-12"
          />
        }
        // O navegador não rola sozinho quando o título já aparece em parte. Só no teclado:
        // com o mouse, a tabela andaria no meio do clique.
        onFocus={({ currentTarget }) => {
          if (currentTarget.matches(":focus-visible")) {
            currentTarget.scrollIntoView({
              block: "nearest",
              inline: "nearest",
            });
          }
        }}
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
