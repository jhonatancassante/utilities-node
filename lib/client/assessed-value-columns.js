// Colunas da tabela de valores venais, para o DataTable.
import { NUMERIC_FIELD_LABELS } from "@/lib/shared/assessed-value-fields.js";

function formatTableValue(value) {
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
    render: (record) => formatTableValue(record[key]),
  })),
];
