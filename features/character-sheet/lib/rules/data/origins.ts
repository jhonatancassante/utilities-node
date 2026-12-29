import { specialOrigins } from "./special-origins.ts";
import type { AttributeId, AttributeModifiers } from "./attributes.ts";
import type { SkillBonuses } from "./skills.ts";
import { SOURCE_BASE_BOOK, type SourceId } from "./sources.ts";

export type OriginItem = {
  item?: string;
  dice?: string;
  quantity?: number;
  value?: number;
  spaces?: number;
  chooseOne?: (string | OriginItem)[];
  chooseItem?: boolean;
  chooseItems?: boolean;
  chooseSkill?: string | string[];
  maximumValue?: number;
  maximumTotalValue?: number;
  approval?: string;
  description?: string;
  effect?: string;
  examples?: string[];
  apparentValue?: number;
  actualValue?: number;
};

// Benefício fixo das origens regionais (Atlas de Arton).
export type OriginEffects = {
  manaFromCharisma?: boolean;
  additionalMana?: number;
  hitPoints?: number;
  hitPointsPerLevel?: number;
  attributeBonus?: AttributeModifiers;
  defenseBonus?: number;
  shieldDefenseIfProficient?: number;
  movement?: number;
  loadCapacityBonus?: number;
  proficiencies?: string[];
  weaponProficiencies?: string[];
  weaponDamageBonuses?: {
    bonus: number;
    weapons?: string[];
    label: string;
    onlyIfProficient?: boolean;
    damageTypes?: string[];
  }[];
  weaponConditionals?: {
    weapon: string;
    withShield: string;
    attack?: number;
    threat?: number;
    defense?: number;
    label: string;
  }[];
  unarmedDamage?: number;
  skillBonuses?: SkillBonuses;
  trainedSkillBonuses?: SkillBonuses;
  skillAttributes?: Record<string, AttributeId>;
  untrainedSkills?: string[];
  resistances?: Record<string, number>;
  damageReductionByType?: Record<string, number>;
  whenNoHeavyArmor?: { damageReduction: number; weaponDamage: number };
  darkvisionOrPerception?: number;
  grantedPowers?: string[];
};

export type Origin = {
  id: string;
  source: SourceId;
  sourcePage: number;
  name: string;
  skills: string[];
  powers: string[];
  specializations?: string[];
  specialChoices?: string[];
  special?: boolean;
  regional?: boolean;
  regions?: string[];
  items?: OriginItem[];
  benefit?: string;
  effects?: OriginEffects;
  choice?: string;
  grantedSpells?: string[];
};

const baseOrigins: Origin[] = [
  {
    id: "acolyte",
    source: SOURCE_BASE_BOOK,
    name: "Acólito",
    skills: ["medicine", "religion", "will"],
    powers: ["medicina", "church-member", "vontade-de-ferro"],
    sourcePage: 85,
  },
  {
    id: "animal-friend",
    source: SOURCE_BASE_BOOK,
    name: "Amigo dos Animais",
    skills: ["animalHandling", "ride"],
    powers: ["special-friend"],
    sourcePage: 85,
  },
  {
    id: "amnesiac",
    source: SOURCE_BASE_BOOK,
    name: "Amnésico",
    skills: [],
    powers: ["gradual-memories"],
    specialChoices: ["one-skill-and-one-power-by-game-master"],
    sourcePage: 86,
  },
  {
    id: "aristocrat",
    source: SOURCE_BASE_BOOK,
    name: "Aristocrata",
    skills: ["diplomacy", "deception", "nobility"],
    powers: ["comandar", "blue-blood"],
    sourcePage: 86,
  },
  {
    id: "artisan",
    source: SOURCE_BASE_BOOK,
    name: "Artesão",
    skills: ["craft", "will"],
    powers: ["fruits-of-labor", "sortudo"],
    sourcePage: 86,
  },
  {
    id: "artist",
    source: SOURCE_BASE_BOOK,
    name: "Artista",
    skills: ["performance", "deception"],
    powers: ["atraente", "artistic-gift", "sortudo", "torcida"],
    sourcePage: 87,
  },
  {
    id: "laboratory-assistant",
    source: SOURCE_BASE_BOOK,
    name: "Assistente de Laboratório",
    skills: ["craft", "mysticism"],
    specializations: ["alchemist"],
    powers: ["that-smell", "veneficio"],
    specialChoices: ["one-tormenta-power"],
    sourcePage: 87,
  },
  {
    id: "scout",
    source: SOURCE_BASE_BOOK,
    name: "Batedor",
    skills: ["stealth", "perception", "survival"],
    powers: ["weatherproof", "estilo-de-disparo", "sentidos-agucados"],
    sourcePage: 88,
  },
  {
    id: "henchman",
    source: SOURCE_BASE_BOOK,
    name: "Capanga",
    skills: ["fight", "intimidation"],
    powers: ["confession"],
    specialChoices: ["one-combat-power"],
    sourcePage: 88,
  },
  {
    id: "charlatan",
    source: SOURCE_BASE_BOOK,
    name: "Charlatão",
    skills: ["deception", "gambling"],
    powers: ["social-climber", "aparencia-inofensiva", "sortudo"],
    sourcePage: 88,
  },
  {
    id: "circus-performer",
    source: SOURCE_BASE_BOOK,
    name: "Circense",
    skills: ["acrobatics", "performance", "reflexes"],
    powers: ["acrobatico", "torcida", "magic-trick"],
    sourcePage: 87,
  },
  {
    id: "criminal",
    source: SOURCE_BASE_BOOK,
    name: "Criminoso",
    skills: ["deception", "stealth", "thievery"],
    powers: ["pickpocket", "veneficio"],
    sourcePage: 89,
  },
  {
    id: "healer",
    source: SOURCE_BASE_BOOK,
    name: "Curandeiro",
    skills: ["medicine", "will"],
    powers: ["medicina", "field-medic", "veneficio"],
    sourcePage: 89,
  },
  {
    id: "hermit",
    source: SOURCE_BASE_BOOK,
    name: "Eremita",
    skills: ["mysticism", "religion", "survival"],
    powers: ["inner-search", "lobo-solitario"],
    sourcePage: 89,
  },
  {
    id: "slave",
    source: SOURCE_BASE_BOOK,
    name: "Escravo",
    skills: ["athletics", "fortitude", "stealth"],
    powers: ["desire-for-freedom", "vitalidade"],
    sourcePage: 90,
  },
  {
    id: "scholar",
    source: SOURCE_BASE_BOOK,
    name: "Estudioso",
    skills: ["knowledge", "war", "mysticism"],
    powers: ["aparencia-inofensiva", "educated-guess"],
    sourcePage: 90,
  },
  {
    id: "farmer",
    source: SOURCE_BASE_BOOK,
    name: "Fazendeiro",
    skills: ["animalHandling", "ride", "craft", "survival"],
    specializations: ["farmer"],
    powers: ["hearty-meal", "ginete"],
    sourcePage: 90,
  },
  {
    id: "outsider",
    source: SOURCE_BASE_BOOK,
    name: "Forasteiro",
    skills: ["ride", "piloting", "survival"],
    powers: ["exotic-culture", "lobo-solitario"],
    sourcePage: 90,
  },
  {
    id: "gladiator",
    source: SOURCE_BASE_BOOK,
    name: "Gladiador",
    skills: ["performance", "fight"],
    powers: ["atraente", "bread-and-circuses", "torcida"],
    specialChoices: ["one-combat-power"],
    sourcePage: 90,
  },
  {
    id: "guard",
    source: SOURCE_BASE_BOOK,
    name: "Guarda",
    skills: ["investigation", "fight", "perception"],
    powers: ["detective", "investigador"],
    specialChoices: ["one-combat-power"],
    sourcePage: 90,
  },
  {
    id: "heir",
    source: SOURCE_BASE_BOOK,
    name: "Herdeiro",
    skills: ["mysticism", "nobility", "craft"],
    powers: ["comandar", "inheritance"],
    sourcePage: 91,
  },
  {
    id: "folk-hero",
    source: SOURCE_BASE_BOOK,
    name: "Herói Camponês",
    skills: ["animalHandling", "craft"],
    powers: ["heroic-heart", "sortudo", "surto-heroico", "torcida"],
    sourcePage: 91,
  },
  {
    id: "sailor",
    source: SOURCE_BASE_BOOK,
    name: "Marujo",
    skills: ["athletics", "gambling", "piloting"],
    powers: ["acrobatico", "passage-by-ship"],
    sourcePage: 91,
  },
  {
    id: "woodsman",
    source: SOURCE_BASE_BOOK,
    name: "Mateiro",
    skills: ["athletics", "stealth", "survival"],
    powers: ["lobo-solitario", "sentidos-agucados", "carcass-seller"],
    sourcePage: 91,
  },
  {
    id: "guild-member",
    source: SOURCE_BASE_BOOK,
    name: "Membro de Guilda",
    skills: ["diplomacy", "deception", "mysticism", "craft"],
    powers: ["foco-em-pericia", "contact-network"],
    sourcePage: 92,
  },
  {
    id: "merchant",
    source: SOURCE_BASE_BOOK,
    name: "Mercador",
    skills: ["diplomacy", "insight", "craft"],
    powers: ["negotiation", "proficiencia", "sortudo"],
    sourcePage: 92,
  },
  {
    id: "miner",
    source: SOURCE_BASE_BOOK,
    name: "Minerador",
    skills: ["athletics", "fortitude", "craft"],
    specializations: ["miner"],
    powers: ["ataque-poderoso", "excavator", "sentidos-agucados"],
    sourcePage: 92,
  },
  {
    id: "nomad",
    source: SOURCE_BASE_BOOK,
    name: "Nômade",
    skills: ["ride", "piloting", "survival"],
    powers: ["lobo-solitario", "backpacker", "sentidos-agucados"],
    sourcePage: 92,
  },
  {
    id: "urchin",
    source: SOURCE_BASE_BOOK,
    name: "Pivete",
    skills: ["stealth", "initiative", "thievery"],
    powers: ["acrobatico", "aparencia-inofensiva", "jack-of-all-trades"],
    sourcePage: 92,
  },
  {
    id: "refugee",
    source: SOURCE_BASE_BOOK,
    name: "Refugiado",
    skills: ["fortitude", "reflexes", "will"],
    powers: ["stoic", "vontade-de-ferro"],
    sourcePage: 92,
  },
  {
    id: "follower",
    source: SOURCE_BASE_BOOK,
    name: "Seguidor",
    skills: ["animalHandling", "craft"],
    powers: ["old-master", "proficiencia", "surto-heroico"],
    sourcePage: 92,
  },
  {
    id: "wild",
    source: SOURCE_BASE_BOOK,
    name: "Selvagem",
    skills: ["perception", "reflexes", "survival"],
    powers: ["lobo-solitario", "rustic-life", "vitalidade"],
    sourcePage: 92,
  },
  {
    id: "soldier",
    source: SOURCE_BASE_BOOK,
    name: "Soldado",
    skills: ["fortitude", "war", "fight", "aim"],
    powers: ["military-influence"],
    specialChoices: ["one-combat-power"],
    sourcePage: 93,
  },
  {
    id: "tavern-keeper",
    source: SOURCE_BASE_BOOK,
    name: "Taverneiro",
    skills: ["diplomacy", "gambling", "craft"],
    specializations: ["cook"],
    powers: ["slop", "proficiencia", "vitalidade"],
    sourcePage: 93,
  },
  {
    id: "worker",
    source: SOURCE_BASE_BOOK,
    name: "Trabalhador",
    skills: ["athletics", "fortitude"],
    powers: ["atletico", "hard-worker"],
    sourcePage: 93,
  },
];

// Origens regionais: um único benefício fixo (registrado como poder de origem
// de mesmo id) mais os poderes que a origem concede.
const regionalOrigins = specialOrigins.map((origin) => ({
  ...origin,
  powers: [origin.id, ...(origin.effects.grantedPowers || [])],
}));

export const origins: readonly Origin[] = Object.freeze([
  ...baseOrigins,
  ...regionalOrigins,
]);
