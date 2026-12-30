// Colunas numéricas dos valores venais: única lista usada pelo model, pelo
// cálculo das certidões, pelo formulário e pela importação por CSV.
export const SECTORS = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "9a",
  "10",
  "11",
  "11a",
  "11b",
  "12",
  "13",
  "14",
  "15",
  "16",
  "17",
] as const;
type SectorField = `sector_${(typeof SECTORS)[number]}`;
export const SECTOR_FIELDS = SECTORS.map(
  (sector): SectorField => `sector_${sector}`,
);

export const BUILDING_TYPES = [
  "residential",
  "commercial",
  "industrial",
] as const;
export const BUILDING_LEVELS = [
  "precarious",
  "simple",
  "regular",
  "medium",
  "good",
  "sophisticated",
] as const;
export type BuildingType = (typeof BUILDING_TYPES)[number];
export type BuildingLevel = (typeof BUILDING_LEVELS)[number];

export type NumericField =
  | SectorField
  | `${BuildingType}_${BuildingLevel}`
  | "cleaning"
  | "garbage"
  | "rural";

export const NUMERIC_FIELDS: NumericField[] = [
  ...SECTOR_FIELDS,
  ...BUILDING_TYPES.flatMap((type) =>
    BUILDING_LEVELS.map((level) => `${type}_${level}` as const),
  ),
  "cleaning",
  "garbage",
  "rural",
];

const BUILDING_TYPE_LABELS = {
  residential: "Residencial",
  commercial: "Comercial",
  industrial: "Industrial",
};
export const BUILDING_LEVEL_LABELS = {
  precarious: "Precário",
  simple: "Simples",
  regular: "Regular",
  medium: "Médio",
  good: "Bom",
  sophisticated: "Sofisticado",
};
export const OTHER_LABELS = {
  cleaning: "Limpeza",
  garbage: "Coleta de lixo",
  rural: "Área rural",
};

export const NUMERIC_FIELD_LABELS: Record<string, string> = {
  ...Object.fromEntries(
    SECTORS.map((sector) => [`sector_${sector}`, `Setor ${sector}`]),
  ),
  ...Object.fromEntries(
    BUILDING_TYPES.flatMap((type) =>
      BUILDING_LEVELS.map((level) => [
        `${type}_${level}`,
        `${BUILDING_TYPE_LABELS[type]} - ${BUILDING_LEVEL_LABELS[level]}`,
      ]),
    ),
  ),
  ...OTHER_LABELS,
};
