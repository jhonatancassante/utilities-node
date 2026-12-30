import type {
  AttributeId,
  AttributeModifiers,
  CreatureSize,
} from "./attributes.ts";
import type { SkillBonuses } from "./skills.ts";
import { SOURCE_BASE_BOOK, type SourceId } from "./sources.ts";
import type { GrantedSpell } from "@/features/character-sheet/lib/rules/data/spells/index.ts";
import {
  SURAGGEL_HERITAGE_IDS,
  suraggelHeritagesById,
} from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/suraggel-heritages.ts";
import { raceFeatureDescriptions } from "./race-feature-descriptions.ts";
import { createThreatsOfArtonRaces } from "@/features/character-sheet/lib/rules/data/books/ameacas-de-arton/races.ts";
import {
  extendGolemRace,
  type GolemVariants,
} from "@/features/character-sheet/lib/rules/data/books/ameacas-de-arton/golem-variants.ts";
import {
  createHeroesOfArtonRaces,
  duendeNatures,
  duendeSizes,
  resolveDuende,
} from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/races.ts";

// Bônus de atributo à escolha do jogador.
export type FlexibleBonuses = {
  count: number;
  allowedAttributes: readonly AttributeId[];
  allowSingleDouble?: boolean;
};

export type RaceTraits = {
  darkvision?: boolean;
  twilightVision?: boolean;
  lightSensitivity?: boolean;
  undergroundPerceptionBonus?: number;
  undergroundSurvivalBonus?: number;
  size?: CreatureSize;
  creatureType?: string;
  movement?: number;
  landMovement?: number;
  swimmingMovement?: number;
  climbMovementEqualsLandMovement?: boolean;
  ignoresArmorAndLoadMovementPenalty?: boolean;
  ignoresDifficultTerrain?: boolean;
  passesTightSpaces?: boolean;
  flight?: { movement: number; costPerRound: number };
  hoverHeight?: number;
  immuneToFallDamage?: boolean;
  fallDamageImmunityEndsWhenUnconscious?: boolean;
  hitPoints?: { initial: number; perLevel: number };
  addAttributeToHitPoints?: AttributeId;
  manaPerLevel?: number;
  manaPerOddLevel?: number;
  minimumRecovery?: string;
  recoveryRequirement?: string;
  manaRecoveryRequiresWaterAfterDays?: number;
  restRequirement?: {
    requiredInertHoursPerDay?: number;
    requiredHoursPerDay?: number;
    requiredEnvironment?: string[];
    recoversHitPointsAndMana: boolean;
    ignoresRestQuality: boolean;
    failureEffect?: string;
  };
  simpleWeapons?: string[];
  firearmProficiency?: boolean;
  martialWeaponProficiency?: boolean;
  tridentIsSimpleWeapon?: boolean;
  weaponAttackBonus?: { weaponGroups: string[]; bonus: number };
  bonusDamageWith?: { weapons: string[]; bonus: number };
  thrownWeaponDamageStep?: number;
  naturalWeapon?: {
    id: string;
    damage: string;
    critical: string;
    damageType: string;
    extraAttackCost: number;
    oncePerRound: boolean;
    requiresOtherWeaponAttack: boolean;
  };
  grantedSpells?: GrantedSpell[];
  requestedSpellCostReduction?: number;
  // Número: bônus fixo. Objeto: bônus ativado, com custo em PM.
  defenseBonus?:
    | number
    | { value: number; cost: number; duration: string; activation: string };
  armorPenalty?: number;
  armorDonningTimeHours?: number;
  normalArmorDonning?: boolean;
  armorCountsAsWornItem?: boolean;
  damageReduction?: Record<string, number>;
  elementalDamageReduction?: number;
  resistances?: Record<string, number>;
  poisonResistance?: number;
  resistanceBonusAgainstLefouAndTormenta?: number;
  immunities?: string[];
  elementalImmunity?: boolean;
  elementalMagicHealing?: number;
  doesNotNeed?: string[];
  noBenefitFromMundaneHealing?: boolean;
  noBenefitFromFoodItems?: boolean;
  healingLightDealsDamage?: boolean;
  darknessDamageRestoresHitPoints?: boolean;
  breatheUnderwater?: boolean;
  animalEmpathy?: boolean;
  canSpeakWithAnimals?: boolean;
  scent?: boolean;
  noFlatFootedAgainstUnseenEnemiesInCloseRange?: boolean;
  totalConcealmentMissChance?: number;
  shakenAdjacentToFallOfAtLeast?: number;
  extraImpactDamagePerDie?: number;
  extraColdDamagePerDie?: number;
  extraFireDamagePerDie?: number;
  skillBonuses?: SkillBonuses;
  skillAttributes?: Record<string, AttributeId>;
  dexterityForAthletics?: boolean;
  skillBonusChoices?: { craft: { bonus: number; selectionKey: string } };
  stealthBonusWithoutArmorOrHeavyClothing?: number;
  ignoresMissingToolPenalty?: boolean;
  bonusWithCorrectTool?: number;
  craftCanReplaceMedicine?: boolean;
  fixedTrainedSkills?: string[];
  bonusTrainedSkillCount?: number;
  bonusTrainedSkillCountReducedBy?: string;
  bonusTrainedSkillOptions?: string[];
  addIntelligenceToSkillCheckCost?: number;
  rerollSavingThrowCost?: number;
  deformitySkillBonuses?: {
    count: number;
    bonus: number;
    countsAsTormentaPower: boolean;
    doesNotCauseCharismaPenalty: boolean;
  };
  canTradeOneDeformityBonusForTormentaPower?: boolean;
  tradedTormentaPowerDoesNotCauseCharismaPenalty?: boolean;
  weaponPoison?: { activation: string; cost: number; hitPointLoss: string };
  stunningGaze?: {
    range: string;
    activation: string;
    cost: number;
    save: string;
    difficultyAttribute: string;
    durationRounds: number;
    oncePerScene: boolean;
  };
  foulOdor?: {
    activation: string;
    cost: number;
    range: string;
    excludedRaces: string[];
    save: string;
    saveAgainst: string;
    difficultyAttribute: string;
    duration: string;
    successfulSaveImmunityDays: number;
  };
  slowedByMagicalFireAndCold?: boolean;
  copiesClassAbilities?: boolean;
  cannotRun?: boolean;
  prolongedCareRecoveryPerLevel?: number;
  longevity?: string;
  longevityMultiplier?: number;
  countsAsElf?: boolean;
  aggelus?: SuraggelLineage;
  sulfure?: SuraggelLineage;
  // Heranças do moreau.
  owl?: { skillBonuses: SkillBonuses };
  snake?: { skillBonuses: SkillBonuses };
  rabbit?: { skillBonuses: SkillBonuses };
  crocodile?: { skillBonuses: SkillBonuses };
  cat?: { skillBonuses: SkillBonuses };
  lion?: { skillBonuses: SkillBonuses };
  bat?: { skillBonuses: SkillBonuses };
};

// Linhagens do suraggel e heranças do moreau, que têm traços próprios.
export type LineageId =
  | "aggelus"
  | "sulfure"
  | "owl"
  | "snake"
  | "rabbit"
  | "crocodile"
  | "cat"
  | "lion"
  | "bat";

type SuraggelLineage = {
  skillBonuses: SkillBonuses;
  grantedSpell: GrantedSpell;
};

// O que a raça pede ao jogador. Lista: opções possíveis; objeto: regra.
export type RaceChoiceRules = {
  [choiceId: string]: readonly string[] | Record<string, unknown> | undefined;
  origin?: { allowed: boolean };
  generalPower?: { count?: number; label?: string };
};

export type Race = {
  id: string;
  source: SourceId;
  sourcePage: number;
  name: string;
  attributeModifiers: AttributeModifiers;
  flexibleBonuses?: FlexibleBonuses;
  features: string[];
  traits?: RaceTraits;
  choices?: RaceChoiceRules;
  optionalChoices?: string[];
  conditionalChoices?: Record<
    string,
    { choice: string; equals: string; orUnset?: boolean }
  >;
  conditionalFeatures?: Record<string, string[]>;
  alternativeAttributeSets?: Record<string, AttributeModifiers>;
  variants?: GolemVariants;
  tierPowerChoice?: string;
  devotees?: "any" | string[];
  // Usa a lista de divindades de outra raça.
  devoteesLikeRace?: string;
};

// Escolhas de raça gravadas na ficha, pela chave de cada escolha.
export type RaceSelections = {
  [choiceId: string]: RaceSelection | undefined;
  chassis?: string;
  golemSize?: string;
  energySource?: string;
  elementalSource?: string;
  lineage?: string;
  heritage?: string;
  heritageOptions?: HeritageOptions;
  attributeSet?: string;
  duendeNature?: string;
  duendeSize?: string;
  animalAttribute?: string;
  generalPower?: string;
  posthumousMemory?: PosthumousMemory;
  powerOptions?: Record<string, PowerOptions>;
  vanguardCraftSpecialization?: string;
  ageSmaller?: boolean;
};

type RaceSelection =
  | string
  | string[]
  | boolean
  | PosthumousMemory
  | HeritageOptions
  | Record<string, PowerOptions>;

// Escolha extra da herança planar do suraggel.
export type HeritageOptions = {
  attribute?: string;
  form?: string;
  skills?: string[];
  spellId?: string;
  ability?: string;
  mode?: string;
  weaponIds?: string[];
};

export type PosthumousMemory = {
  type?: string;
  id?: string;
  raceId?: string;
  featureId?: string;
};

// Opções de um poder de raça (perícia, magia, familiar...).
export type PowerOptions = Record<string, string>;

// O golem, o osteon e o trog servem de base a raças dos suplementos.
export type BaseRaces = Readonly<Record<string, Race>> &
  Record<"golem" | "osteon" | "trog", Race>;

const baseRaces: BaseRaces = Object.freeze({
  human: {
    id: "human",
    source: SOURCE_BASE_BOOK,
    name: "Humano",
    attributeModifiers: {},
    flexibleBonuses: {
      count: 3,
      allowedAttributes: [
        "strength",
        "dexterity",
        "constitution",
        "intelligence",
        "wisdom",
        "charisma",
      ],
    },
    features: ["versatile"],
    choices: {
      versatile: {
        trainedSkills: 2,
        canTradeOneSkillForGeneralPower: true,
      },
    },
    sourcePage: 19,
  },
  dwarf: {
    id: "dwarf",
    source: SOURCE_BASE_BOOK,
    name: "Anão",
    attributeModifiers: { constitution: 2, wisdom: 1, dexterity: -1 },
    features: [
      "rock-knowledge",
      "slow-and-steady",
      "tough-as-stone",
      "heredrimm-tradition",
    ],
    traits: {
      darkvision: true,
      undergroundPerceptionBonus: 2,
      undergroundSurvivalBonus: 2,
      movement: 6,
      ignoresArmorAndLoadMovementPenalty: true,
      hitPoints: { initial: 3, perLevel: 1 },
      simpleWeapons: ["axes", "hammers", "mauls", "picks"],
      weaponAttackBonus: {
        weaponGroups: ["axes", "hammers", "mauls", "picks"],
        bonus: 2,
      },
    },
    sourcePage: 20,
  },
  dahllan: {
    id: "dahllan",
    source: SOURCE_BASE_BOOK,
    name: "Dahllan",
    attributeModifiers: { wisdom: 2, dexterity: 1, intelligence: -1 },
    features: ["friend-of-plants", "allihanna-armor", "wild-empathy"],
    traits: {
      grantedSpells: [{ id: "controlar-plantas", attribute: "wisdom" }],
      defenseBonus: {
        value: 2,
        cost: 1,
        duration: "scene",
        activation: "movement",
      },
      animalEmpathy: true,
    },
    sourcePage: 21,
  },
  elf: {
    id: "elf",
    source: SOURCE_BASE_BOOK,
    name: "Elfo",
    attributeModifiers: { intelligence: 2, dexterity: 1, constitution: -1 },
    features: ["grace-of-glorienn", "magical-blood", "elven-senses"],
    traits: {
      movement: 12,
      manaPerLevel: 1,
      twilightVision: true,
      skillBonuses: { mysticism: 2, perception: 2 },
    },
    sourcePage: 22,
  },
  goblin: {
    id: "goblin",
    source: SOURCE_BASE_BOOK,
    name: "Goblin",
    attributeModifiers: { dexterity: 2, intelligence: 1, charisma: -1 },
    features: ["ingenious", "spelunker", "slender-pest", "street-rat"],
    traits: {
      ignoresMissingToolPenalty: true,
      bonusWithCorrectTool: 2,
      darkvision: true,
      climbMovementEqualsLandMovement: true,
      size: "small",
      movement: 9,
      skillBonuses: { fortitude: 2 },
      minimumRecovery: "character-level",
    },
    sourcePage: 23,
  },
  lefou: {
    id: "lefou",
    source: SOURCE_BASE_BOOK,
    name: "Lefou",
    attributeModifiers: { charisma: -1 },
    flexibleBonuses: {
      count: 3,
      allowedAttributes: [
        "strength",
        "dexterity",
        "constitution",
        "intelligence",
        "wisdom",
      ],
    },
    features: ["spawn-of-tormenta", "deformity"],
    choices: {
      deformity: {
        skillBonuses: 2,
        bonus: 2,
        canTradeOneForTormentaPower: true,
      },
    },
    traits: {
      creatureType: "monster",
      resistanceBonusAgainstLefouAndTormenta: 5,
      deformitySkillBonuses: {
        count: 2,
        bonus: 2,
        countsAsTormentaPower: true,
        doesNotCauseCharismaPenalty: true,
      },
      canTradeOneDeformityBonusForTormentaPower: true,
      tradedTormentaPowerDoesNotCauseCharismaPenalty: true,
    },
    sourcePage: 24,
  },
  minotaur: {
    id: "minotaur",
    source: SOURCE_BASE_BOOK,
    name: "Minotauro",
    attributeModifiers: { strength: 2, constitution: 1, wisdom: -1 },
    features: ["horns", "rigid-hide", "scent", "fear-of-heights"],
    traits: {
      naturalWeapon: {
        id: "horns",
        damage: "1d6",
        critical: "x2",
        damageType: "piercing",
        extraAttackCost: 1,
        oncePerRound: true,
        requiresOtherWeaponAttack: true,
      },
      defenseBonus: 1,
      scent: true,
      noFlatFootedAgainstUnseenEnemiesInCloseRange: true,
      totalConcealmentMissChance: 20,
      shakenAdjacentToFallOfAtLeast: 3,
    },
    sourcePage: 25,
  },
  qareen: {
    id: "qareen",
    source: SOURCE_BASE_BOOK,
    name: "Qareen",
    attributeModifiers: { charisma: 2, intelligence: 1, wisdom: -1 },
    features: ["wishes", "elemental-resistance", "mystic-tattoo"],
    choices: {
      elementalResistance: [
        "cold",
        "electricity",
        "fire",
        "acid",
        "light",
        "darkness",
      ],
      mysticTattoo: { spellCircle: 1, attribute: "charisma" },
    },
    traits: {
      requestedSpellCostReduction: 1,
      elementalDamageReduction: 10,
    },
    sourcePage: 26,
  },
  golem: {
    id: "golem",
    source: SOURCE_BASE_BOOK,
    name: "Golem",
    attributeModifiers: { strength: 2, constitution: 1, charisma: -1 },
    features: [
      "chassis",
      "artificial-creature",
      "created-purpose",
      "elemental-source",
    ],
    choices: {
      elementalSource: ["water", "air", "fire", "earth"],
      origin: { allowed: false },
      generalPower: { count: 1 },
    },
    traits: {
      movement: 6,
      ignoresArmorAndLoadMovementPenalty: true,
      defenseBonus: 2,
      armorPenalty: -2,
      armorDonningTimeHours: 24,
      creatureType: "construct",
      darkvision: true,
      immunities: ["fatigue", "metabolic-effects", "poison"],
      doesNotNeed: ["breathing", "food", "sleep"],
      noBenefitFromMundaneHealing: true,
      noBenefitFromFoodItems: true,
      restRequirement: {
        requiredInertHoursPerDay: 8,
        recoversHitPointsAndMana: true,
        ignoresRestQuality: true,
      },
      craftCanReplaceMedicine: true,
      elementalImmunity: true,
      elementalMagicHealing: 0.5,
    },
    sourcePage: 27,
  },
  hynne: {
    id: "hynne",
    source: SOURCE_BASE_BOOK,
    name: "Hynne",
    attributeModifiers: { dexterity: 2, charisma: 1, strength: -1 },
    features: ["thrower", "small-and-stout", "saving-luck"],
    traits: {
      size: "small",
      movement: 6,
      thrownWeaponDamageStep: 1,
      skillBonuses: { deception: 2 },
      dexterityForAthletics: true,
      rerollSavingThrowCost: 1,
    },
    sourcePage: 27,
  },
  kliren: {
    id: "kliren",
    source: SOURCE_BASE_BOOK,
    name: "Kliren",
    attributeModifiers: { intelligence: 2, charisma: 1, strength: -1 },
    features: ["hybrid", "ingenuity", "fragile-bones", "vanguard"],
    traits: {
      bonusTrainedSkillCount: 1,
      addIntelligenceToSkillCheckCost: 2,
      extraImpactDamagePerDie: 1,
      firearmProficiency: true,
      skillBonusChoices: {
        craft: { bonus: 2, selectionKey: "vanguardCraftSpecialization" },
      },
    },
    sourcePage: 28,
  },
  medusa: {
    id: "medusa",
    source: SOURCE_BASE_BOOK,
    name: "Medusa",
    attributeModifiers: { dexterity: 2, charisma: 1 },
    features: ["spawn-of-megalokk", "venomous-nature", "stunning-gaze"],
    traits: {
      creatureType: "monster",
      darkvision: true,
      poisonResistance: 5,
      weaponPoison: { activation: "movement", cost: 1, hitPointLoss: "1d12" },
      stunningGaze: {
        range: "close",
        activation: "movement",
        cost: 1,
        save: "fortitude",
        difficultyAttribute: "charisma",
        durationRounds: 1,
        oncePerScene: true,
      },
    },
    sourcePage: 28,
  },
  osteon: {
    id: "osteon",
    source: SOURCE_BASE_BOOK,
    name: "Osteon",
    attributeModifiers: { constitution: -1 },
    flexibleBonuses: {
      count: 3,
      allowedAttributes: [
        "strength",
        "dexterity",
        "intelligence",
        "wisdom",
        "charisma",
      ],
    },
    features: [
      "bone-armor",
      "posthumous-memory",
      "skeletal-nature",
      "price-of-undeath",
    ],
    choices: {
      posthumousMemory: [
        "trained-skill",
        "general-power",
        "humanoid-race-feature",
      ],
    },
    traits: {
      damageReduction: { cutting: 5, cold: 5, piercing: 5 },
      creatureType: "undead",
      darkvision: true,
      immunities: ["fatigue", "metabolic-effects", "darkness", "poison"],
      doesNotNeed: ["breathing", "food", "sleep"],
      noBenefitFromFoodItems: true,
      healingLightDealsDamage: true,
      darknessDamageRestoresHitPoints: true,
      recoveryRequirement: "eight-hours-under-starlight-or-underground",
      restRequirement: {
        requiredHoursPerDay: 8,
        requiredEnvironment: ["starlight", "underground"],
        recoversHitPointsAndMana: true,
        ignoresRestQuality: true,
        failureEffect: "hunger",
      },
    },
    sourcePage: 29,
  },
  merfolk: {
    id: "merfolk",
    source: SOURCE_BASE_BOOK,
    name: "Sereia/Tritão",
    attributeModifiers: {},
    flexibleBonuses: {
      count: 3,
      allowedAttributes: [
        "strength",
        "dexterity",
        "constitution",
        "intelligence",
        "wisdom",
        "charisma",
      ],
    },
    features: [
      "song-of-the-seas",
      "master-of-the-trident",
      "amphibious-transformation",
    ],
    choices: {
      songOfTheSeas: [
        "amedrontar",
        "comando",
        "despedacar",
        "enfeiticar",
        "hipnotismo",
        "sono",
      ],
    },
    traits: {
      tridentIsSimpleWeapon: true,
      bonusDamageWith: { weapons: ["javelin", "spear", "trident"], bonus: 2 },
      breatheUnderwater: true,
      swimmingMovement: 12,
      landMovement: 9,
      manaRecoveryRequiresWaterAfterDays: 1,
    },
    sourcePage: 30,
  },
  sylph: {
    id: "sylph",
    source: SOURCE_BASE_BOOK,
    name: "Sílfide",
    attributeModifiers: { charisma: 2, dexterity: 1, strength: -2 },
    features: ["butterfly-wings", "nature-spirit", "faerie-magic"],
    choices: {
      faerieMagic: ["criar-ilusao", "enfeiticar", "luz", "sono"],
    },
    traits: {
      size: "tiny",
      hoverHeight: 1.5,
      movement: 9,
      ignoresDifficultTerrain: true,
      immuneToFallDamage: true,
      fallDamageImmunityEndsWhenUnconscious: true,
      flight: { movement: 12, costPerRound: 1 },
      creatureType: "spirit",
      twilightVision: true,
      canSpeakWithAnimals: true,
    },
    sourcePage: 30,
  },
  suraggel: {
    id: "suraggel",
    source: SOURCE_BASE_BOOK,
    name: "Suraggel",
    attributeModifiers: {},
    alternativeAttributeSets: {
      aggelus: { wisdom: 2, charisma: 1 },
      sulfure: { dexterity: 2, intelligence: 1 },
    },
    features: ["divine-heritage", "holy-light", "unholy-shadows"],
    conditionalFeatures: {
      aggelus: ["holy-light"],
      sulfure: ["unholy-shadows"],
    },
    choices: {
      lineage: ["aggelus", "sulfure"],
      // Herança planar de Deuses de Arton: substitui Luz Sagrada/Sombra Profana.
      heritage: SURAGGEL_HERITAGE_IDS,
    },
    optionalChoices: ["heritage"],
    traits: {
      creatureType: "spirit",
      darkvision: true,
      aggelus: {
        skillBonuses: { diplomacy: 2, insight: 2 },
        grantedSpell: { id: "luz", attribute: "charisma", type: "divine" },
      },
      sulfure: {
        skillBonuses: { deception: 2, stealth: 2 },
        grantedSpell: {
          id: "escuridao",
          attribute: "intelligence",
          type: "divine",
        },
      },
    },
    sourcePage: 30,
  },
  trog: {
    id: "trog",
    source: SOURCE_BASE_BOOK,
    name: "Trog",
    attributeModifiers: { constitution: 2, strength: 1, intelligence: -1 },
    features: ["foul-odor", "bite", "reptilian", "cold-blooded"],
    traits: {
      foulOdor: {
        activation: "standard",
        cost: 2,
        range: "close",
        excludedRaces: ["trog"],
        save: "fortitude",
        saveAgainst: "poison",
        difficultyAttribute: "constitution",
        duration: "1d6-rounds",
        successfulSaveImmunityDays: 1,
      },
      naturalWeapon: {
        id: "bite",
        damage: "1d6",
        critical: "x2",
        damageType: "piercing",
        extraAttackCost: 1,
        oncePerRound: true,
        requiresOtherWeaponAttack: true,
      },
      creatureType: "monster",
      darkvision: true,
      defenseBonus: 1,
      stealthBonusWithoutArmorOrHeavyClothing: 5,
      extraColdDamagePerDie: 1,
    },
    sourcePage: 31,
  },
});

export const races: Readonly<Record<string, Race>> = Object.freeze({
  ...baseRaces,
  golem: extendGolemRace(baseRaces.golem),
  ...createThreatsOfArtonRaces(baseRaces),
  ...createHeroesOfArtonRaces(),
});

function sumModifiers(...sets: (AttributeModifiers | undefined)[]) {
  const result: AttributeModifiers = {};

  for (const set of sets) {
    // As chaves dos modificadores são sempre atributos.
    for (const [attribute, value] of Object.entries(set || {}) as [
      AttributeId,
      number,
    ][]) {
      result[attribute] = (result[attribute] || 0) + value;
    }
  }

  return result;
}

const SIZE_STEPS: CreatureSize[] = [
  "tiny",
  "small",
  "medium",
  "large",
  "huge",
  "colossal",
];

// Criança (idades variadas, Heróis de Arton p. 288): uma categoria de tamanho
// menor que o padrão da raça. Raças Minúsculas não mudam.
function applySmallerSize(
  race: Race | undefined,
  choices: RaceSelections | null,
) {
  if (!race || !choices?.ageSmaller) {
    return race;
  }

  const size = race.traits?.size || "medium";
  const smaller = SIZE_STEPS[Math.max(0, SIZE_STEPS.indexOf(size) - 1)]!;

  return smaller === size
    ? race
    : { ...race, traits: { ...race.traits, size: smaller } };
}

// Raça com as variantes escolhidas aplicadas (hoje, chassi e tamanho do
// golem desperto, Ameaças de Arton p. 134). Sem escolhas, devolve a raça
// como está: o golem do Livro Base é o golem de ferro médio.
export function resolveRaceVariant(
  raceId: string,
  choices: RaceSelections | null = {},
): Race | undefined {
  return applySmallerSize(resolveRaceVariantBase(raceId, choices), choices);
}

function resolveRaceVariantBase(
  raceId: string,
  choices: RaceSelections | null = {},
): Race | undefined {
  const race = races[raceId];

  if (raceId === "duende") {
    return resolveDuende(race!, choices);
  }

  const variants = race?.variants;

  if (!variants) {
    return race;
  }

  // O `as string` nas chaves: escolha ausente não acha nada no catálogo, como esperado.
  const chassis =
    variants.chassis[choices?.chassis as string] || variants.chassis.ferro!;
  const size = variants.size[choices?.golemSize as string];

  if (!choices?.chassis && !size) {
    return race;
  }

  const traits: RaceTraits = { ...race.traits };
  for (const key of variants.chassisTraitKeys) {
    delete traits[key];
  }
  if (!chassis.traits.normalArmorDonning) {
    traits.armorDonningTimeHours = 24;
  }
  Object.assign(traits, chassis.traits);
  if (size) {
    traits.size = size.id === "medium" ? undefined : size.id;
  }

  const resolved: Race = {
    ...race,
    attributeModifiers: sumModifiers(
      variants.baseAttributeModifiers,
      chassis.attributeModifiers,
      size?.attributeModifiers,
    ),
    traits,
  };

  delete resolved.flexibleBonuses;
  if (chassis.flexibleBonuses) {
    resolved.flexibleBonuses = {
      count: chassis.flexibleBonuses.count,
      allowedAttributes: [
        "strength",
        "dexterity",
        "constitution",
        "intelligence",
        "wisdom",
        "charisma",
      ],
    };
  }

  return resolved;
}

export function getRaceFeatureDetails(
  raceId: string,
  choices: RaceSelections | null = null,
) {
  const race = races[raceId];

  if (!race) {
    throw new Error(`Raça não encontrada: ${raceId}.`);
  }

  const conditionalFeatureIds = Object.values(
    race.conditionalFeatures || {},
  ).flat();
  // Escolha ausente não acha nada nos catálogos (daí o `as string` nas chaves).
  const heritage =
    raceId === "suraggel"
      ? suraggelHeritagesById[choices?.heritage as string]
      : null;
  const ownFeatureIds =
    choices && race.conditionalFeatures
      ? [
          ...race.features.filter(
            (featureId) => !conditionalFeatureIds.includes(featureId),
          ),
          ...(heritage ? [] : race.conditionalFeatures[choices.lineage!] || []),
        ]
      : race.features;
  const memory = race.choices?.posthumousMemory
    ? choices?.posthumousMemory
    : null;
  const memoryFeatureId =
    memory?.type === "humanoid-race-feature" &&
    races[memory.raceId!]?.features?.find((id) => id === memory.featureId);
  const featureIds = memoryFeatureId
    ? [...ownFeatureIds, memoryFeatureId]
    : ownFeatureIds;

  const variants = race.variants;
  const chassis = variants?.chassis[choices?.chassis as string];
  const energySource = choices?.energySource;

  const details = featureIds.map((featureId) => {
    if (featureId === "chassis" && chassis) {
      return {
        id: `chassis-${chassis.id}`,
        name: `Chassi de ${chassis.name}`,
        description: `${chassis.description}${
          chassis.traits.normalArmorDonning
            ? ""
            : " Vestir ou remover uma armadura leva um dia; por ser acoplada, ela não conta no limite de itens que você pode usar, mas você só pode usar uma armadura."
        }`,
      };
    }

    const usesEnergySource =
      featureId === "elemental-source" &&
      energySource &&
      energySource !== "elemental";
    const resolvedId = usesEnergySource ? "energy-source" : featureId;
    const definition = raceFeatureDescriptions[resolvedId];

    if (!definition) {
      throw new Error(
        `Descrição da habilidade racial ausente: ${raceId}/${featureId}`,
      );
    }

    return { id: resolvedId, ...definition };
  });

  if (raceId === "duende") {
    const nature = duendeNatures[choices?.duendeNature as string];
    const size = duendeSizes[choices?.duendeSize as string];

    return [
      ...details,
      ...(nature
        ? [
            {
              id: `duende-nature-${nature.id}`,
              name: `Natureza: ${nature.name}`,
              description: nature.description,
            },
          ]
        : []),
      ...(size
        ? [
            {
              id: `duende-size-${size.id}`,
              name: `Tamanho: ${size.name}`,
              description: size.description,
            },
          ]
        : []),
    ];
  }

  if (!heritage) {
    return details;
  }

  return [
    ...details,
    {
      id: `heritage-${heritage.id}`,
      name: heritage.name,
      description: heritage.description,
    },
  ];
}

export const racesWithFeatureDetails = Object.freeze(
  Object.fromEntries(
    Object.entries(races).map(([raceId, race]) => [
      raceId,
      Object.freeze({
        ...race,
        featureDetails: Object.freeze(getRaceFeatureDetails(raceId)),
      }),
    ]),
  ),
);
