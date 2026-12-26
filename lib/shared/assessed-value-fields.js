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
];
export const SECTOR_FIELDS = SECTORS.map((sector) => `sector_${sector}`);

export const BUILDING_TYPES = ["residential", "commercial", "industrial"];
export const BUILDING_LEVELS = [
  "precarious",
  "simple",
  "regular",
  "medium",
  "good",
  "sophisticated",
];

export const NUMERIC_FIELDS = [
  ...SECTOR_FIELDS,
  ...BUILDING_TYPES.flatMap((type) =>
    BUILDING_LEVELS.map((level) => `${type}_${level}`),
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

export const NUMERIC_FIELD_LABELS = {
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
