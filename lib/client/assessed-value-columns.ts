// Colunas da tabela de valores venais, para o DataTable.
import type { AssessedValueItem } from "@/lib/client/api.ts";
import { createColumns } from "@/lib/client/data-table.ts";
import {
  NUMERIC_FIELD_LABELS,
  NUMERIC_FIELDS,
  type NumericField,
} from "@/lib/shared/assessed-value-fields.ts";

// O que a listagem e a prévia da importação têm em comum: os campos da planilha.
export type AssessedValueRow = Pick<
  AssessedValueItem,
  "year" | "decree" | NumericField
>;

function formatTableValue(value: unknown) {
  return value === undefined
    ? "—"
    : Number(value).toLocaleString("pt-BR", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
}

export function getAssessedValueColumns<Item extends AssessedValueRow>(
  fields = NUMERIC_FIELDS,
) {
  const column = createColumns<Item>();
  // Os vazios ficam no fim nas duas ordens.
  const sortUndefined = "last" as const;

  return column.columns([
    column.accessor((record) => record.year, {
      id: "year",
      header: "Ano",
      enableHiding: false,
    }),
    column.accessor((record) => record.decree || undefined, {
      id: "decree",
      header: "Decreto",
      sortUndefined,
    }),
    ...fields.map((field) =>
      column.accessor(
        (record) =>
          record[field] === null ? undefined : Number(record[field]),
        {
          id: field,
          header: NUMERIC_FIELD_LABELS[field]!,
          sortUndefined,
          cell: ({ getValue }) => formatTableValue(getValue()),
        },
      ),
    ),
  ]);
}
