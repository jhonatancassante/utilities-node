// Especializações de Ofício. Cada treinamento em Ofício é uma perícia
// separada, então um personagem pode ter vários (um por escolha de perícia).
// Os ids são estáveis; textos livres continuam aceitos (ofícios criados).

export const CRAFT_OPTIONS = Object.freeze([
  { id: "alchemist", name: "Alquimia" },
  { id: "armorer", name: "Armeiro" },
  { id: "artisan", name: "Artesão" },
  { id: "cook", name: "Culinária" },
  { id: "tailor", name: "Alfaiate" },
  { id: "masonry", name: "Alvenaria" },
  { id: "carpenter", name: "Carpinteiro" },
  { id: "jeweler", name: "Joalheiro" },
  { id: "farmer", name: "Fazendeiro" },
  { id: "fisher", name: "Pescador" },
  { id: "innkeeper", name: "Estalajadeiro" },
  { id: "scribe", name: "Escriba" },
  { id: "sculptor", name: "Escultor" },
  { id: "engineer", name: "Engenhoqueiro" },
  { id: "painter", name: "Pintor" },
  { id: "miner", name: "Minerador" },
  { id: "tattooist", name: "Tatuador" },
  { id: "barber", name: "Barbeiro" },
  { id: "leatherworker", name: "Coureiro" },
  { id: "servant", name: "Serviçal" },
]);

const strip = (value: unknown) =>
  String(value || "")
    .trim()
    .toLocaleLowerCase("pt-BR")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

// Nomes antigos e variações aceitos para cada id.
const ALIASES: Record<string, string[]> = {
  alchemist: ["alquimista", "alquimia"],
  armorer: ["armeiro", "armoreiro"],
  artisan: ["artesao", "artesa"],
  cook: ["cozinheiro", "culinaria", "cozinha"],
  tailor: ["alfaiate"],
  masonry: ["alvenaria", "pedreiro"],
  carpenter: ["carpinteiro"],
  jeweler: ["joalheiro"],
  farmer: ["fazendeiro"],
  fisher: ["pescador"],
  innkeeper: ["estalajadeiro"],
  scribe: ["escriba"],
  sculptor: ["escultor"],
  engineer: ["engenhoqueiro"],
  painter: ["pintor"],
  miner: ["minerador", "mineiro"],
  tattooist: ["tatuador"],
  barber: ["barbeiro"],
  leatherworker: ["coureiro"],
  servant: ["servical"],
};

const ALIAS_TO_ID = new Map<string, string>(
  Object.entries(ALIASES).flatMap(([id, names]): [string, string][] => [
    [id, id],
    ...names.map((name): [string, string] => [name, id]),
  ]),
);

export function normalizeCraftSpecialization(value: string | undefined) {
  const normalized = strip(value);

  return ALIAS_TO_ID.get(normalized) || normalized;
}

// Nome exibido: ids conhecidos usam o rótulo; textos livres ficam como foram
// digitados.
export function getCraftName(value: string) {
  const id = ALIAS_TO_ID.get(strip(value));

  return CRAFT_OPTIONS.find((option) => option.id === id)?.name || value;
}

// A especialização de uma fonte é uma lista (uma por treinamento em Ofício).
// Rascunhos antigos guardavam um texto só.
export function toCraftList(value: string | string[] | undefined): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => String(item ?? ""));
  }

  return typeof value === "string" && value ? [value] : [];
}

export function craftMatches(value: string | undefined, id: string) {
  const normalized = strip(value);

  return (
    normalizeCraftSpecialization(value) === id ||
    (ALIASES[id] || []).some((alias) => normalized.includes(alias))
  );
}

// Ids de perícia por especialização ("craft-scribe"), usados nos
// pré-requisitos de poderes que exigem um Ofício específico.
export function toCraftSkillIds(values: readonly (string | undefined)[] = []) {
  return [
    ...new Set(
      values
        .map((value) => normalizeCraftSpecialization(value))
        .filter(Boolean)
        .map((id) => `craft-${id}`),
    ),
  ];
}

// Qual dos `count` treinamentos em Ofício mostra o erro: o primeiro sem
// especialização ou, se há duas iguais, o último.
export function getCraftErrorIndex(values: readonly string[], count: number) {
  const empty = Array.from({ length: count }, (_, i) => values[i]).findIndex(
    (value) => !value?.trim(),
  );

  return empty < 0 ? count - 1 : empty;
}
