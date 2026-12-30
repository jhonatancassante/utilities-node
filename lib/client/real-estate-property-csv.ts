// Converte o CSV do cadastro imobiliário nos registros enviados à importação.
import { parseCsvTable } from "@/lib/client/csv-import.ts";
import { hasTwoDecimals, parseDecimal } from "@/lib/shared/decimal.ts";

// Um imóvel do arquivo, com os nomes das colunas do banco.
export type PropertyImportRecord = {
  year: number;
  annual: boolean;
  [field: string]: string | number | boolean | null;
} & {
  // Só existe quando o arquivo traz a coluna.
  ctm?: string | number | boolean | null;
};

const MAX_IMPORT_RECORDS = 100000;
const CSV_FIELDS = Object.fromEntries([
  ["IdFisico", "physical_property_id"],
  ["InscrFisico", "physical_registration"],
  ["Ctm", "ctm"],
  ["CtmCount", "ctm_count"],
  ["Englobamento", "grouping"],
  ["ImovelQuadra", "property_block"],
  ["ImovelLotes", "property_lots"],
  ["AreaTerreno", "land_area"],
  ["AreaEdificada", "built_area"],
  ["ImovelBairro", "property_neighborhood"],
  ["Proprietario", "owner_name"],
  ["Compromissario", "promissory_buyer"],
  ["SetorTerreno", "land_sector"],
  ["ImovelLogradouro", "property_street"],
  ["ImovelNumero", "property_number"],
  ["ImovelComplemento", "property_complement"],
  ["TipoConstr", "construction_type"],
  ["FracaoIdeal", "ideal_fraction"],
  ["Pontos", "points"],
]);
const REQUIRED_FIELDS = [
  "physical_property_id",
  "physical_registration",
  "ctm",
  "ctm_count",
  "grouping",
  "land_area",
  "property_neighborhood",
  "owner_name",
  "land_sector",
  "property_street",
];
const NULLABLE_FIELDS = [
  "property_block",
  "property_lots",
  "promissory_buyer",
  "property_number",
  "property_complement",
  "construction_type",
  "ideal_fraction",
  "points",
];
const INTEGER_FIELDS = [
  "physical_property_id",
  "ctm_count",
  "construction_type",
  "points",
];
const NUMBER_FIELDS = [
  "land_area",
  "built_area",
  "property_number",
  "ideal_fraction",
];

function parseValue(field: string, value: string, rowNumber: number) {
  if (!value) {
    if (REQUIRED_FIELDS.includes(field)) {
      throw new Error(
        "Linha " + rowNumber + ": o campo " + field + " é obrigatório.",
      );
    }
    if (NULLABLE_FIELDS.includes(field)) {
      return null;
    }
    if (field === "built_area") {
      return 0;
    }
    return undefined;
  }
  if (INTEGER_FIELDS.includes(field) || NUMBER_FIELDS.includes(field)) {
    const number = parseDecimal(value);
    if (
      !hasTwoDecimals(number) ||
      number < 0 ||
      (INTEGER_FIELDS.includes(field) && !Number.isInteger(number))
    ) {
      throw new Error(
        `Linha ${rowNumber}: valor numérico inválido no campo ${field} (${value}). Escreva como 1234,56, com até duas casas decimais.`,
      );
    }
    return number;
  }
  return field === "grouping" ? value.toUpperCase() : value;
}

export function parsePropertiesCsv(
  source: string,
  {
    delimiter,
    year,
    annual,
  }: { delimiter?: string; year: number; annual: boolean },
) {
  return parseCsvTable(source, {
    delimiter,
    fields: CSV_FIELDS,
    maxRecords: MAX_IMPORT_RECORDS,
  }).map(({ rowNumber, values }) => {
    const record: PropertyImportRecord = { year, annual };
    for (const [field, raw] of Object.entries(values)) {
      const value = parseValue(field, raw, rowNumber);
      if (value !== undefined) {
        record[field] = value;
      }
    }
    return record;
  });
}
