// components/DataTable/ColumnsMenu.tsx
// Escolha das colunas que aparecem na tabela.
import type { ReactTable, RowData } from "@tanstack/react-table";
import { Settings2Icon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { DataTableFeatures } from "@/lib/client/data-table.ts";

function ColumnsMenu<Item extends RowData>({
  table,
}: {
  table: ReactTable<DataTableFeatures, Item>;
}) {
  const columns = table
    .getAllColumns()
    .filter((column) => column.accessorFn && column.getCanHide());

  if (columns.length < 2) {
    return null;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" size="sm" />}>
        <Settings2Icon />
        Colunas
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-auto">
        {columns.map((column) => (
          <DropdownMenuCheckboxItem
            key={column.id}
            checked={column.getIsVisible()}
            // Uma coluna fica sempre à vista.
            disabled={
              column.getIsVisible() &&
              columns.filter((item) => item.getIsVisible()).length === 1
            }
            onCheckedChange={(checked) => column.toggleVisibility(checked)}
          >
            {String(column.columnDef.header)}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default ColumnsMenu;
