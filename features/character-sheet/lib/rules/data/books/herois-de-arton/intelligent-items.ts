// Itens inteligentes (pp. 269–270): tabelas de geração e ego. O item segue
// sendo menor, médio, maior ou artefato; ganha nível, atributos mentais,
// sentidos, comunicação e poderes secundários.

// Nível e ego base por categoria (Tabela 3-14/3-15).
type MentalAttributes = {
  intelligence?: number;
  wisdom?: number;
  charisma?: number;
};

type IntelligentItemPower = {
  // Nome da magia.
  spell?: string;
  note?: string;
  // Perícias treinadas.
  skills?: string[];
  attributeBonus?: number;
};

type IntelligentItemPowerRow = [
  min: number,
  max: number,
  power: IntelligentItemPower,
];

type IntelligentItemPowerRange = Readonly<
  { min: number; max: number } & IntelligentItemPower
>;

export const intelligentItemCategories: Readonly<
  Record<string, Readonly<{ name: string; level: number; ego: number }>>
> = Object.freeze({
  minor: Object.freeze({ name: "Menor", level: 9, ego: 5 }),
  medium: Object.freeze({ name: "Médio", level: 13, ego: 10 }),
  major: Object.freeze({ name: "Maior", level: 17, ego: 15 }),
  artifact: Object.freeze({ name: "Artefato", level: 20, ego: 20 }),
});

// Pontos de ego por poder e por tipo de comunicação (Tabela 3-15).
export const intelligentItemEgoModifiers = Object.freeze({
  attributePoint: 1,
  minorPower: 1,
  majorPower: 2,
  communication: Object.freeze<Record<string, number>>({
    empathy: 0,
    speech: 1,
    telepathy: 2,
  }),
});

// Tabela 3-13: d% → atributos (modificadores a Int/Sab/Car), sentidos,
// comunicação e poderes secundários.
export const intelligentItemCapabilities = Object.freeze([
  {
    min: 1,
    max: 25,
    attributes: { intelligence: -1, wisdom: 0, charisma: -2 },
    senses: ["normal"],
    communication: "empathy",
    minorPowers: 1,
    majorPowers: 0,
  },
  {
    min: 26,
    max: 50,
    attributes: { intelligence: 0, wisdom: 1, charisma: -1 },
    senses: ["normal"],
    communication: "empathy",
    minorPowers: 2,
    majorPowers: 0,
  },
  {
    min: 51,
    max: 75,
    attributes: { intelligence: 1, wisdom: 2, charisma: 0 },
    senses: ["normal", "darkvision"],
    communication: "speech",
    minorPowers: 2,
    majorPowers: 1,
  },
  {
    min: 76,
    max: 90,
    attributes: { intelligence: 2, wisdom: 3, charisma: 1 },
    senses: ["normal", "blindsense-short"],
    communication: "speech",
    minorPowers: 3,
    majorPowers: 1,
  },
  {
    min: 91,
    max: 100,
    attributes: { intelligence: 3, wisdom: 4, charisma: 2 },
    senses: ["normal", "blindsense-medium"],
    communication: "telepathy",
    minorPowers: 3,
    majorPowers: 2,
  },
]);

// Tabela 3-14. `spell` aponta o nome da magia; `skills` lista perícias
// treinadas; `attributeBonus` dá +1 em um atributo do usuário (aleatório).
const minorRows: IntelligentItemPowerRow[] = [
  [1, 10, { spell: "Adaga Mental" }],
  [11, 15, { spell: "Bênção", note: "apenas no usuário" }],
  [16, 19, { spell: "Compreensão" }],
  [20, 22, { spell: "Controlar Plantas" }],
  [23, 26, { spell: "Criar Ilusão" }],
  [27, 31, { spell: "Controlar Fogo" }],
  [32, 40, { spell: "Curar Ferimentos" }],
  [41, 45, { spell: "Desespero Esmagador" }],
  [46, 50, { spell: "Globo da Verdade de Gwen" }],
  [51, 55, { spell: "Ligação Telepática" }],
  [56, 60, { spell: "Localização" }],
  [61, 65, { spell: "Purificação" }],
  [66, 75, { spell: "Raio Solar" }],
  [76, 80, { spell: "Soco de Arsenal" }],
  [81, 85, { spell: "Sopro das Uivantes" }],
  [86, 90, { spell: "Velocidade" }],
];
const majorRows: IntelligentItemPowerRow[] = [
  [1, 8, { spell: "Augúrio" }],
  [9, 14, { spell: "Campo de Força" }],
  [15, 20, { spell: "Círculo da Justiça" }],
  [21, 26, { spell: "Condição" }],
  [27, 31, { spell: "Disfarce Ilusório" }],
  [32, 33, { spell: "Escuridão" }],
  [34, 36, { spell: "Hipnotismo" }],
  [37, 40, { spell: "Visão Mística" }],
  [41, 45, { spell: "Vitalidade Fantasma" }],
  [46, 55, { skills: ["knowledge", "religion"] }],
  [56, 65, { skills: ["diplomacy", "nobility"] }],
  [66, 75, { skills: ["deception", "gambling"] }],
  [76, 80, { skills: ["intimidation", "survival"] }],
  [81, 90, { skills: ["insight", "perception"] }],
  [91, 100, { skills: ["mysticism"] }],
];
// A tabela de menores termina em 90; 91–100 dá +1 em atributo do usuário.
const minorTail: IntelligentItemPowerRow[] = [[91, 100, { attributeBonus: 1 }]];

const toRows = (
  rowsList: IntelligentItemPowerRow[],
): readonly IntelligentItemPowerRange[] =>
  Object.freeze(
    rowsList.map(([min, max, power]) => Object.freeze({ min, max, ...power })),
  );

export const intelligentItemMinorPowers = toRows([...minorRows, ...minorTail]);
export const intelligentItemMajorPowers = toRows(majorRows);

// Poderes de menores/maiores podem ser rolados na mesma tabela; repetidos
// são ignorados.
export function findIntelligentItemPower(
  table: readonly IntelligentItemPowerRange[],
  roll: number,
) {
  return table.find(({ min, max }) => roll >= min && roll <= max) ?? null;
}

// Ego = base da categoria + soma dos atributos mentais + poderes + comunicação.
type IntelligentItemEgoInput = {
  category: string;
  attributes: MentalAttributes;
  minorPowers?: number;
  majorPowers?: number;
  communication?: string;
};

export function calculateIntelligentItemEgo({
  category,
  attributes,
  minorPowers = 0,
  majorPowers = 0,
  communication = "empathy",
}: IntelligentItemEgoInput) {
  const base = intelligentItemCategories[category]?.ego;
  if (base === undefined) {
    throw new Error(`Categoria de item inteligente inválida: ${category}`);
  }
  const attributePoints =
    (attributes.intelligence ?? 0) +
    (attributes.wisdom ?? 0) +
    (attributes.charisma ?? 0);
  return (
    base +
    attributePoints * intelligentItemEgoModifiers.attributePoint +
    minorPowers * intelligentItemEgoModifiers.minorPower +
    majorPowers * intelligentItemEgoModifiers.majorPower +
    (intelligentItemEgoModifiers.communication[communication] ?? 0)
  );
}

// PM do item = nível + atributos mentais.
export function calculateIntelligentItemMana({
  category,
  attributes,
}: Pick<IntelligentItemEgoInput, "category" | "attributes">) {
  const level = intelligentItemCategories[category]!.level;
  return (
    level +
    (attributes.intelligence ?? 0) +
    (attributes.wisdom ?? 0) +
    (attributes.charisma ?? 0)
  );
}
