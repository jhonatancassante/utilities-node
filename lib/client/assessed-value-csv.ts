// Converte o CSV dos valores venais nos registros enviados à importação.
import { parseCsvTable } from "@/lib/client/csv-import.ts";
import { NUMERIC_FIELDS } from "@/lib/shared/assessed-value-fields.ts";
import { hasTwoDecimals, parseDecimal } from "@/lib/shared/decimal.ts";

export const CSV_FIELDS = ["year", "decree", ...NUMERIC_FIELDS];
const MAX_IMPORT_RECORDS = 500;

function parseCsvValue(
  field: string,
  value: string | undefined,
  rowNumber: number,
) {
  if (!value) {
    return null;
  }
  if (field === "decree") {
    if (value.length > 12) {
      throw new Error(
        "Linha " + rowNumber + ": o decreto deve ter até 12 caracteres.",
      );
    }
    return value;
  }
  const parsed = parseDecimal(value);
  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new Error(
      "Linha " + rowNumber + ": valor inválido na coluna " + field + ".",
    );
  }
  if (field === "year") {
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 9999) {
      throw new Error(
        "Linha " + rowNumber + ": o ano deve ser um inteiro entre 1 e 9999.",
      );
    }
    return parsed;
  }
  if (parsed > 9999999999.99 || !hasTwoDecimals(parsed)) {
    throw new Error(
      "Linha " + rowNumber + ": " + field + " aceita até duas casas decimais.",
    );
  }
  return parsed;
}

export function parseAssessedValuesCsv(source: string, delimiter?: string) {
  return parseCsvTable(source, {
    delimiter,
    fields: Object.fromEntries(CSV_FIELDS.map((field) => [field, field])),
    maxRecords: MAX_IMPORT_RECORDS,
  }).map(({ rowNumber, values }) => {
    if (!values.year) {
      throw new Error("Linha " + rowNumber + ": o ano é obrigatório.");
    }
    return Object.fromEntries(
      CSV_FIELDS.map((field) => [
        field,
        parseCsvValue(field, values[field], rowNumber),
      ]),
    );
  });
}
