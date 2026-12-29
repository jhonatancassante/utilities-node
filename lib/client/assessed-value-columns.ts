// Colunas da tabela de valores venais, para o DataTable.
import type { AssessedValueItem } from "@/lib/client/api.ts";
import {
  NUMERIC_FIELD_LABELS,
  type NumericField,
} from "@/lib/shared/assessed-value-fields.ts";

function formatTableValue(value: unknown) {
  return value === null || value === undefined
    ? "—"
    : Number(value).toLocaleString("pt-BR", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
}

export const ASSESSED_VALUE_COLUMNS = [
  { key: "year", label: "Ano" },
  { key: "decree", label: "Decreto" },
  ...Object.entries(NUMERIC_FIELD_LABELS).map(([key, label]) => ({
    key,
    label,
    render: (record: AssessedValueItem) =>
      formatTableValue(record[key as NumericField]),
  })),
];
