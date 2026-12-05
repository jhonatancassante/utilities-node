import { classPowers } from "@/features/character-sheet/lib/rules/data/class-powers/index.js";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.js";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.js";
import { generalPowers } from "@/features/character-sheet/lib/rules/data/general-powers.js";
import { grantedPowers } from "@/features/character-sheet/lib/rules/data/granted-powers.js";
import { originPowers } from "@/features/character-sheet/lib/rules/data/origin-powers.js";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.js";
import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.js";
import { tormentaPowers } from "@/features/character-sheet/lib/rules/data/tormenta-powers.js";

// Rótulos em português usados pela interface. Os ids ficam em inglês e os
// catálogos não são alterados. Um id sem rótulo volta como o próprio id (nunca
// um texto inventado); `labels.test.js` garante que nenhum id usado fica sem.

const RACE_AND_CLASS_FEATURE_LABELS = {
  versatile: "Versátil",
  "rock-knowledge": "Conhecimento das Rochas",
  "slow-and-steady": "Devagar e Sempre",
  "tough-as-stone": "Duro como Pedra",
  "heredrimm-tradition": "Tradição de Heredrimm",
  "friend-of-plants": "Amiga das Plantas",
  "allihanna-armor": "Armadura de Allihanna",
  "wild-empathy": "Empatia Selvagem",
  "grace-of-glorienn": "Graça de Glórienn",
  "magical-blood": "Sangue Mágico",
  "elven-senses": "Sentidos Élficos",
  ingenious: "Engenhosidade",
  spelunker: "Espelunqueiro",
  "slender-pest": "Peste Esguia",
  "street-rat": "Rato das Ruas",
  "spawn-of-tormenta": "Cria da Tormenta",
  deformity: "Deformidade",
  horns: "Chifres",
  "rigid-hide": "Couro Rígido",
  scent: "Faro",
  "fear-of-heights": "Medo de Altura",
  wishes: "Desejos",
  "elemental-resistance": "Resistência Elemental",
  "mystic-tattoo": "Tatuagem Mística",
  chassis: "Chassi",
  "artificial-creature": "Criatura Artificial",
  "created-purpose": "Propósito de Criação",
  "elemental-source": "Fonte Elemental",
  thrower: "Arremessador",
  "small-and-stout": "Pequeno e Rechonchudo",
  "saving-luck": "Sorte Salvadora",
  hybrid: "Híbrido",
  "fragile-bones": "Ossos Frágeis",
  vanguard: "Vanguardista",
  "spawn-of-megalokk": "Cria de Megalokk",
  "venomous-nature": "Natureza Venenosa",
  "stunning-gaze": "Olhar Atordoante",
  "bone-armor": "Armadura Óssea",
  "posthumous-memory": "Memória Póstuma",
  "skeletal-nature": "Natureza Esquelética",
  "price-of-undeath": "Preço da Não Vida",
  "song-of-the-seas": "Canção dos Mares",
  "master-of-the-trident": "Mestre do Tridente",
  "amphibious-transformation": "Transformação Anfíbia",
  "butterfly-wings": "Asas de Borboleta",
  "nature-spirit": "Espírito da Natureza",
  "faerie-magic": "Magia das Fadas",
  "divine-heritage": "Herança Divina",
  "holy-light": "Luz Sagrada (Aggelus)",
  "unholy-shadows": "Sombras Profanas (Sulfure)",
  "foul-odor": "Mau Cheiro",
  bite: "Mordida",
  reptilian: "Reptiliano",
  "cold-blooded": "Sangue Frio",
  "arcanist-path": "Caminho do Arcanista",
  spellcasting: "Conjuração",
  "spells-circle-1": "Magias de 1º círculo",
  "rage-2": "Fúria +2",
  "inspiration-1": "Inspiração +1",
  audacity: "Audácia",
  insolence: "Insolência",
  "prey-mark-1d4": "Marca da Presa (1d4)",
  tracker: "Rastreador",
  "bulwark-2": "Baluarte +2",
  "code-of-honor": "Código de Honra",
  "faithful-devotee": "Devoto Fiel",
  tough: "Durão",
  "special-attack-4": "Ataque Especial +4",
  ingenuity: "Engenhosidade",
  prototype: "Protótipo",
  "sneak-attack-1d6": "Ataque Furtivo (1d6)",
  expertise: "Especialista",
  "brawl-1d6": "Briga (1d6)",
  "lightning-blow": "Golpe Relâmpago",
  "self-confidence": "Autoconfiança",
  spoils: "Espólios",
  pride: "Orgulho",
  blessed: "Abençoado",
  "hero-code": "Código do Herói",
  "divine-strike-1d8": "Golpe Divino (1d8)",
};

const CLASS_FEATURE_LABELS = {
  "arcanist-path": "Caminho do Arcanista",
  spellcasting: "Magias",
  "spells-circle-1": "Magias de 1º círculo",
  "spells-circle-2": "Magias de 2º círculo",
  "spells-circle-3": "Magias de 3º círculo",
  "spells-circle-4": "Magias de 4º círculo",
  "spells-circle-5": "Magias de 5º círculo",
  "arcane-high-magic": "Alta Arcana",
  "rage-2": "Fúria +2",
  "rage-3": "Fúria +3",
  "rage-4": "Fúria +4",
  "rage-5": "Fúria +5",
  "wild-instinct-1": "Instinto Selvagem +1",
  "wild-instinct-2": "Instinto Selvagem +2",
  "wild-instinct-3": "Instinto Selvagem +3",
  "damage-reduction-2": "Redução de Dano 2",
  "damage-reduction-4": "Redução de Dano 4",
  "damage-reduction-6": "Redução de Dano 6",
  "damage-reduction-8": "Redução de Dano 8",
  "damage-reduction-10": "Redução de Dano 10",
  "titanic-rage": "Fúria Titânica",
  "inspiration-1": "Inspiração +1",
  "inspiration-2": "Inspiração +2",
  "inspiration-3": "Inspiração +3",
  "inspiration-4": "Inspiração +4",
  "inspiration-5": "Inspiração +5",
  eclectic: "Eclético",
  "complete-artist": "Artista Completo",
  audacity: "Audácia",
  insolence: "Insolência",
  evasion: "Evasão",
  "cunning-dodge-1": "Esquiva Sagaz +1",
  "cunning-dodge-2": "Esquiva Sagaz +2",
  "cunning-dodge-3": "Esquiva Sagaz +3",
  "cunning-dodge-4": "Esquiva Sagaz +4",
  "cunning-dodge-5": "Esquiva Sagaz +5",
  panache: "Panache",
  "improved-evasion": "Evasão Aprimorada",
  "nimb-luck": "Sorte de Nimb",
  "prey-mark-1d4": "Marca da Presa (+1d4)",
  "prey-mark-1d8": "Marca da Presa (+1d8)",
  "prey-mark-1d12": "Marca da Presa (+1d12)",
  "prey-mark-2d8": "Marca da Presa (+2d8)",
  "prey-mark-2d10": "Marca da Presa (+2d10)",
  tracker: "Rastreador",
  explorer: "Explorador",
  "explorer-path": "Caminho do Explorador",
  "master-hunter": "Mestre Caçador",
  "bulwark-2": "Baluarte +2",
  "bulwark-4": "Baluarte +4",
  "bulwark-6": "Baluarte +6",
  "bulwark-8": "Baluarte +8",
  "bulwark-10": "Baluarte +10",
  "knight-path": "Caminho do Cavaleiro",
  "code-of-honor": "Código de Honra",
  "duel-2": "Duelo +2",
  "duel-3": "Duelo +3",
  "duel-4": "Duelo +4",
  "duel-5": "Duelo +5",
  "bulwark-adjacent-allies": "Baluarte (aliados adjacentes)",
  resolute: "Resoluto",
  "bulwark-close-allies": "Baluarte (aliados em alcance curto)",
  "final-bravery": "Bravura Final",
  "faithful-devotee": "Devoto Fiel",
  "wild-empathy": "Empatia Selvagem",
  "wilderness-path": "Caminho dos Ermos",
  "force-of-nature": "Força da Natureza",
  "divine-hand": "Mão da Divindade",
  "special-attack-4": "Ataque Especial +4",
  "special-attack-8": "Ataque Especial +8",
  "special-attack-12": "Ataque Especial +12",
  "special-attack-16": "Ataque Especial +16",
  "special-attack-20": "Ataque Especial +20",
  tough: "Durão",
  "extra-attack": "Ataque Extra",
  champion: "Campeão",
  ingenuity: "Engenhosidade",
  prototype: "Protótipo",
  "craft-superior-item-1": "Fabricar Item Superior (1 melhoria)",
  "craft-superior-item-2": "Fabricar Item Superior (2 melhorias)",
  "craft-superior-item-3": "Fabricar Item Superior (3 melhorias)",
  "craft-superior-item-4": "Fabricar Item Superior (4 melhorias)",
  merchant: "Comerciante",
  "find-weakness": "Encontrar Fraqueza",
  "craft-magic-item-lesser": "Fabricar Item Mágico (menor)",
  "craft-magic-item-medium": "Fabricar Item Mágico (médio)",
  "craft-magic-item-greater": "Fabricar Item Mágico (maior)",
  "dragons-eye": "Olho do Dragão",
  masterpiece: "Obra-Prima",
  "sneak-attack-1d6": "Ataque Furtivo (1d6)",
  "sneak-attack-2d6": "Ataque Furtivo (2d6)",
  "sneak-attack-3d6": "Ataque Furtivo (3d6)",
  "sneak-attack-4d6": "Ataque Furtivo (4d6)",
  "sneak-attack-5d6": "Ataque Furtivo (5d6)",
  "sneak-attack-6d6": "Ataque Furtivo (6d6)",
  "sneak-attack-7d6": "Ataque Furtivo (7d6)",
  "sneak-attack-8d6": "Ataque Furtivo (8d6)",
  "sneak-attack-9d6": "Ataque Furtivo (9d6)",
  "sneak-attack-10d6": "Ataque Furtivo (10d6)",
  expertise: "Especialista",
  "uncanny-dodge": "Esquiva Sobrenatural",
  "eyes-in-the-back": "Olhos nas Costas",
  "right-person-for-the-job": "Pessoa Certa para o Serviço",
  "brawl-1d6": "Briga (1d6)",
  "brawl-1d8": "Briga (1d8)",
  "brawl-1d10": "Briga (1d10)",
  "brawl-2d6": "Briga (2d6)",
  "brawl-2d8": "Briga (2d8)",
  "lightning-blow": "Golpe Relâmpago",
  "thick-skin-constitution": "Casca Grossa (Con)",
  "thick-skin-constitution-1": "Casca Grossa (Con+1)",
  "thick-skin-constitution-2": "Casca Grossa (Con+2)",
  "thick-skin-constitution-3": "Casca Grossa (Con+3)",
  "thick-skin-constitution-4": "Casca Grossa (Con+4)",
  "cruel-blow": "Golpe Cruel",
  "violent-blow": "Golpe Violento",
  "king-of-the-street-2d10": "Dono da Rua (2d10)",
  "self-confidence": "Autoconfiança",
  spoils: "Espólio",
  pride: "Orgulho",
  "sharp-words-2d6": "Palavras Afiadas (2d6)",
  "sharp-words-4d6": "Palavras Afiadas (4d6)",
  "sharp-words-6d6": "Palavras Afiadas (6d6)",
  "sharp-words-8d6": "Palavras Afiadas (8d6)",
  "sharp-words-10d6": "Palavras Afiadas (10d6)",
  wealth: "Riqueza",
  "shout-orders": "Gritar Ordens",
  "aristocratic-presence": "Presença Aristocrática",
  royalty: "Realeza",
  blessed: "Abençoado",
  "hero-code": "Código do Herói",
  "divine-strike-1d8": "Golpe Divino (+1d8)",
  "divine-strike-2d8": "Golpe Divino (+2d8)",
  "divine-strike-3d8": "Golpe Divino (+3d8)",
  "divine-strike-4d8": "Golpe Divino (+4d8)",
  "divine-strike-5d8": "Golpe Divino (+5d8)",
  "lay-on-hands-1d8-1": "Cura pelas Mãos (1d8+1 PV)",
  "lay-on-hands-2d8-2": "Cura pelas Mãos (2d8+2 PV)",
  "lay-on-hands-3d8-3": "Cura pelas Mãos (3d8+3 PV)",
  "lay-on-hands-4d8-4": "Cura pelas Mãos (4d8+4 PV)",
  "lay-on-hands-5d8-5": "Cura pelas Mãos (5d8+5 PV)",
  "holy-aura": "Aura Sagrada",
  "justice-blessing": "Bênção da Justiça",
  "holy-avenger": "Vingador Sagrado",
};

export const FEATURE_LABELS = Object.freeze({
  ...RACE_AND_CLASS_FEATURE_LABELS,
  ...CLASS_FEATURE_LABELS,
});

export const PROFICIENCY_LABELS = Object.freeze({
  "simple-weapons": "Armas Simples",
  "martial-weapons": "Armas Marciais",
  "exotic-weapons": "Armas Exóticas",
  firearms: "Armas de Fogo",
  "light-armor": "Armaduras Leves",
  "heavy-armor": "Armaduras Pesadas",
  shields: "Escudos",
  "chosen-weapon": "Arma Escolhida",
});

// Especialização de Ofício escolhida na ficha.
export const CRAFT_SPECIALIZATION_LABELS = Object.freeze({
  alchemist: "Alquimista",
  cook: "Cozinheiro",
  farmer: "Fazendeiro",
  miner: "Minerador",
});

// Especialização de perícia citada em pré-requisitos (ex.: Ofício (Alquimia)).
export const SKILL_REQUIREMENT_SPECIALIZATION_LABELS = Object.freeze({
  alchemist: "Alquimia",
  armorer: "Armeiro",
  cook: "Culinária",
  scribe: "Escriba",
});

// Escolhas raciais (chave da escolha e, quando fixos, seus valores).
export const RACE_CHOICE_LABELS = Object.freeze({
  lineage: "Linhagem",
  elementalResistance: "Resistência Elemental",
  elementalSource: "Fonte Elemental",
  posthumousMemory: "Memória Póstuma",
  songOfTheSeas: "Canto dos Mares",
  faerieMagic: "Magia das Fadas",
});

export const RACE_CHOICE_VALUE_LABELS = Object.freeze({
  aggelus: "Aggelus",
  sulfure: "Sulfure",
  cold: "Frio",
  electricity: "Eletricidade",
  fire: "Fogo",
  acid: "Ácido",
  light: "Luz",
  darkness: "Trevas",
  water: "Água",
  air: "Ar",
  earth: "Terra",
  "trained-skill": "Perícia treinada",
  "general-power": "Poder geral",
  "humanoid-race-feature": "Habilidade de raça humanoide",
});

const labelOf = (labels, id) => labels[id] ?? id;

export const getFeatureLabel = (id) => labelOf(FEATURE_LABELS, id);

export const getProficiencyLabel = (id) => labelOf(PROFICIENCY_LABELS, id);

export const getCraftSpecializationLabel = (id) =>
  labelOf(CRAFT_SPECIALIZATION_LABELS, id);

export const getRaceChoiceLabel = (choiceId) =>
  labelOf(RACE_CHOICE_LABELS, choiceId);

export function getRaceChoiceValueLabel(value) {
  return (
    RACE_CHOICE_VALUE_LABELS[value] ??
    spells.find(({ id }) => id === value)?.name ??
    value
  );
}

export const getSkillName = (id) => skills[id]?.name ?? id;

export const getClassName = (id) => classes[id]?.name ?? id;

export const getDeityName = (id) => deities[id]?.name ?? id;

const allClassPowers = Object.values(classPowers).flat();

// Nome de qualquer poder (de origem, geral, concedido, da Tormenta, de classe)
// ou magia citado em pré-requisitos e seleções.
export function getPowerName(id) {
  return (
    originPowers[id]?.name ??
    generalPowers[id]?.name ??
    grantedPowers[id]?.name ??
    tormentaPowers[id]?.name ??
    allClassPowers.find((power) => power.id === id)?.name ??
    spells.find((spell) => spell.id === id)?.name ??
    id
  );
}
