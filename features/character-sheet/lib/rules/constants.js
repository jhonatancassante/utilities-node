import { attributes } from "./data/attributes.js";

// Constantes compartilhadas pelo motor e pela interface. Os valores vêm dos
// catálogos em `data/` quando já existem lá; aqui ficam só os que não tinham
// dono. Ids em inglês; os rótulos em português são o que aparece na tela.

export const ATTRIBUTE_IDS = Object.freeze([...attributes.names]);

export const ATTRIBUTE_LABELS = Object.freeze({ ...attributes.labels });

// Custo, em pontos, de cada valor na compra de atributos.
export const ATTRIBUTE_POINT_BUY_COSTS = Object.freeze({
  ...attributes.pointBuyCosts,
});

export const MAX_CHARACTER_LEVEL = 20;

// Método Khalmyr (Heróis de Arton, p. 281): distribua 3, 3, 2, 1, 0 e –1.
export const KHALMYR_ATTRIBUTE_VALUES = Object.freeze([
  ...attributes.khalmyrValues,
]);

// Método "Livre": a mesa define os valores; só limitamos a faixa plausível.
export const FREE_ATTRIBUTE_MIN = -5;
export const FREE_ATTRIBUTE_MAX = 10;

export const SPELLCASTING_CLASS_IDS = Object.freeze([
  "arcanist",
  "bard",
  "cleric",
  "druid",
  "friar",
  "necromancer",
  "martial-mage",
  "hermit",
  "usurper",
  "ventanista",
]);

export const SPELL_SCHOOLS = Object.freeze({
  abjuration: "Abjuração",
  conjuration: "Convocação",
  divination: "Adivinhação",
  enchantment: "Encantamento",
  evocation: "Evocação",
  illusion: "Ilusão",
  necromancy: "Necromancia",
  transmutation: "Transmutação",
});

export const SPELL_SCHOOL_IDS = Object.freeze(Object.keys(SPELL_SCHOOLS));

// Caminhos do Arcanista.
export const ARCANIST_PATH_LABELS = Object.freeze({
  witch: "Bruxo",
  sorcerer: "Feiticeiro",
  wizard: "Mago",
});

export const CHARACTER_TIERS = Object.freeze([
  { id: "beginner", label: "Iniciante", minLevel: 1, maxLevel: 4 },
  { id: "veteran", label: "Veterano", minLevel: 5, maxLevel: 10 },
  { id: "champion", label: "Campeão", minLevel: 11, maxLevel: 16 },
  { id: "legend", label: "Lenda", minLevel: 17, maxLevel: 20 },
]);
