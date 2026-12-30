import type { ArcanistPath } from "@/features/character-sheet/lib/rules/constants.ts";
import type { AttributeId } from "./attributes.ts";
import { createClassVariants } from "./class-variants.ts";
import type { SpellcastingRules } from "./spellcasting.ts";
import {
  SOURCE_BASE_BOOK,
  SOURCE_GODS_OF_ARTON,
  SOURCE_HEROES_OF_ARTON,
  type SourceId,
} from "./sources.ts";

export type ClassFeatureChoice = {
  level: number;
  id: string;
  label: string;
  options: { id: string; name: string }[];
};

export type ClassGrantedSpell = {
  spellId: string;
  minLevel: number;
  attribute: AttributeId;
  note: string;
};

export type CharacterClass = {
  id: string;
  source: SourceId;
  sourcePage: number;
  name: string;
  hitPoints: { initial: number; perLevel: number };
  mana: {
    perLevel: number;
    attribute?: AttributeId;
    attributeChoice?: AttributeId[];
  };
  magicPaths?: Record<ArcanistPath, AttributeId>;
  firstLevelManaBonus?: { attribute: AttributeId; feature: string };
  trainedSkills: {
    fixed: string[];
    choose: number;
    chooseFrom: string[];
    chooseGroups?: string[][];
  };
  proficiencies: string[];
  // Classe variante (Heróis de Arton): segue as regras de outra classe.
  variant?: boolean;
  baseClassId?: string;
  trainedSkillsFrom?: string;
  spellcastingFrom?: "bard" | "druid";
  featuresByLevel?: LevelFeatures;
  classPowerLevels?: number[];
  excludedPowerIds?: string[];
  grantedSpells?: ClassGrantedSpell[];
  featureChoice?: ClassFeatureChoice;
  spellcasting?: SpellcastingRules;
  noDevotion?: boolean;
  proficienciesByLevel?: Record<number, string[]>;
};

// Habilidades recebidas em cada nível de classe.
export type LevelFeatures = Record<number, string[]>;

const baseClasses: Record<string, CharacterClass> = {
  arcanist: {
    id: "arcanist",
    source: SOURCE_BASE_BOOK,
    name: "Arcanista",
    hitPoints: { initial: 8, perLevel: 2 },
    mana: { perLevel: 6, attributeChoice: ["intelligence", "charisma"] },
    magicPaths: {
      witch: "intelligence",
      sorcerer: "charisma",
      wizard: "intelligence",
    },
    trainedSkills: {
      fixed: ["mysticism", "will"],
      choose: 2,
      chooseFrom: [
        "knowledge",
        "diplomacy",
        "deception",
        "war",
        "initiative",
        "intimidation",
        "insight",
        "investigation",
        "nobility",
        "craft",
        "perception",
      ],
    },
    proficiencies: [],
    sourcePage: 38,
  },
  barbarian: {
    id: "barbarian",
    source: SOURCE_BASE_BOOK,
    name: "Bárbaro",
    hitPoints: { initial: 24, perLevel: 6 },
    mana: { perLevel: 3 },
    trainedSkills: {
      fixed: ["fortitude", "fight"],
      choose: 4,
      chooseFrom: [
        "animalHandling",
        "athletics",
        "ride",
        "initiative",
        "intimidation",
        "craft",
        "perception",
        "aim",
        "survival",
        "will",
      ],
    },
    proficiencies: ["martial-weapons", "shields"],
    sourcePage: 42,
  },
  bard: {
    id: "bard",
    source: SOURCE_BASE_BOOK,
    name: "Bardo",
    hitPoints: { initial: 12, perLevel: 3 },
    mana: { perLevel: 4, attribute: "charisma" },
    trainedSkills: {
      fixed: ["performance", "reflexes"],
      choose: 6,
      chooseFrom: [
        "acrobatics",
        "ride",
        "knowledge",
        "diplomacy",
        "deception",
        "stealth",
        "initiative",
        "insight",
        "investigation",
        "gambling",
        "thievery",
        "fight",
        "mysticism",
        "nobility",
        "perception",
        "aim",
        "will",
      ],
    },
    proficiencies: ["martial-weapons"],
    sourcePage: 48,
  },
  buccaneer: {
    id: "buccaneer",
    source: SOURCE_BASE_BOOK,
    name: "Bucaneiro",
    hitPoints: { initial: 16, perLevel: 4 },
    mana: { perLevel: 3 },
    trainedSkills: {
      fixed: ["reflexes"],
      choose: 4,
      chooseGroups: [["fight", "aim"]],
      chooseFrom: [
        "acrobatics",
        "athletics",
        "performance",
        "deception",
        "fortitude",
        "stealth",
        "initiative",
        "intimidation",
        "gambling",
        "fight",
        "craft",
        "perception",
        "piloting",
        "aim",
      ],
    },
    proficiencies: ["martial-weapons"],
    sourcePage: 52,
  },
  hunter: {
    id: "hunter",
    source: SOURCE_BASE_BOOK,
    name: "Caçador",
    hitPoints: { initial: 16, perLevel: 4 },
    mana: { perLevel: 4 },
    trainedSkills: {
      fixed: ["survival"],
      choose: 6,
      chooseGroups: [["fight", "aim"]],
      chooseFrom: [
        "animalHandling",
        "athletics",
        "ride",
        "medicine",
        "fortitude",
        "stealth",
        "initiative",
        "investigation",
        "fight",
        "craft",
        "perception",
        "aim",
        "reflexes",
      ],
    },
    proficiencies: ["martial-weapons", "shields"],
    sourcePage: 55,
  },
  knight: {
    id: "knight",
    source: SOURCE_BASE_BOOK,
    name: "Cavaleiro",
    hitPoints: { initial: 20, perLevel: 5 },
    mana: { perLevel: 3 },
    trainedSkills: {
      fixed: ["fortitude", "fight"],
      choose: 2,
      chooseFrom: [
        "animalHandling",
        "athletics",
        "ride",
        "diplomacy",
        "war",
        "initiative",
        "intimidation",
        "nobility",
        "perception",
        "will",
      ],
    },
    proficiencies: ["martial-weapons", "heavy-armor", "shields"],
    sourcePage: 58,
  },
  cleric: {
    id: "cleric",
    source: SOURCE_BASE_BOOK,
    name: "Clérigo",
    hitPoints: { initial: 16, perLevel: 4 },
    mana: { perLevel: 5, attribute: "wisdom" },
    trainedSkills: {
      fixed: ["religion", "will"],
      choose: 2,
      chooseFrom: [
        "knowledge",
        "medicine",
        "diplomacy",
        "fortitude",
        "initiative",
        "insight",
        "fight",
        "mysticism",
        "nobility",
        "craft",
        "perception",
      ],
    },
    proficiencies: ["heavy-armor", "shields"],
    sourcePage: 62,
  },
  friar: {
    id: "friar",
    source: SOURCE_GODS_OF_ARTON,
    name: "Frade",
    hitPoints: { initial: 12, perLevel: 3 },
    mana: { perLevel: 6, attribute: "wisdom" },
    trainedSkills: {
      fixed: ["religion", "will"],
      choose: 4,
      chooseFrom: [
        "animalHandling",
        "performance",
        "knowledge",
        "medicine",
        "diplomacy",
        "fortitude",
        "war",
        "initiative",
        "intimidation",
        "insight",
        "investigation",
        "mysticism",
        "craft",
        "perception",
        "nobility",
      ],
    },
    proficiencies: [],
    sourcePage: 39,
  },
  druid: {
    id: "druid",
    source: SOURCE_BASE_BOOK,
    name: "Druida",
    hitPoints: { initial: 16, perLevel: 4 },
    mana: { perLevel: 4, attribute: "wisdom" },
    trainedSkills: {
      fixed: ["survival", "will"],
      choose: 4,
      chooseFrom: [
        "animalHandling",
        "athletics",
        "ride",
        "knowledge",
        "medicine",
        "fortitude",
        "initiative",
        "insight",
        "fight",
        "mysticism",
        "craft",
        "perception",
        "religion",
      ],
    },
    proficiencies: ["shields"],
    sourcePage: 66,
  },
  trainer: {
    id: "trainer",
    source: SOURCE_HEROES_OF_ARTON,
    name: "Treinador",
    hitPoints: { initial: 12, perLevel: 3 },
    mana: { perLevel: 4 },
    trainedSkills: {
      fixed: ["animalHandling", "will"],
      choose: 4,
      chooseFrom: [
        "athletics",
        "ride",
        "diplomacy",
        "war",
        "initiative",
        "intimidation",
        "insight",
        "fight",
        "craft",
        "perception",
        "aim",
        "reflexes",
        "religion",
        "survival",
      ],
    },
    proficiencies: [],
    sourcePage: 16,
  },
  warrior: {
    id: "warrior",
    source: SOURCE_BASE_BOOK,
    name: "Guerreiro",
    hitPoints: { initial: 20, perLevel: 5 },
    mana: { perLevel: 3 },
    trainedSkills: {
      fixed: ["fortitude"],
      choose: 2,
      chooseGroups: [["fight", "aim"]],
      chooseFrom: [
        "animalHandling",
        "athletics",
        "ride",
        "war",
        "initiative",
        "intimidation",
        "fight",
        "craft",
        "perception",
        "aim",
        "reflexes",
      ],
    },
    proficiencies: ["martial-weapons", "heavy-armor", "shields"],
    sourcePage: 70,
  },
  inventor: {
    id: "inventor",
    source: SOURCE_BASE_BOOK,
    name: "Inventor",
    hitPoints: { initial: 12, perLevel: 3 },
    mana: { perLevel: 4 },
    trainedSkills: {
      fixed: ["craft", "will"],
      choose: 4,
      chooseFrom: [
        "knowledge",
        "medicine",
        "diplomacy",
        "fortitude",
        "initiative",
        "investigation",
        "fight",
        "craft",
        "mysticism",
        "piloting",
        "perception",
        "aim",
      ],
    },
    proficiencies: [],
    sourcePage: 74,
  },
  rogue: {
    id: "rogue",
    source: SOURCE_BASE_BOOK,
    name: "Ladino",
    hitPoints: { initial: 12, perLevel: 3 },
    mana: { perLevel: 4 },
    trainedSkills: {
      fixed: ["thievery", "reflexes"],
      choose: 8,
      chooseFrom: [
        "acrobatics",
        "athletics",
        "performance",
        "ride",
        "knowledge",
        "diplomacy",
        "deception",
        "stealth",
        "initiative",
        "intimidation",
        "insight",
        "investigation",
        "gambling",
        "fight",
        "craft",
        "perception",
        "piloting",
        "aim",
      ],
    },
    proficiencies: [],
    sourcePage: 78,
  },
  fighter: {
    id: "fighter",
    source: SOURCE_BASE_BOOK,
    name: "Lutador",
    hitPoints: { initial: 20, perLevel: 5 },
    mana: { perLevel: 3 },
    trainedSkills: {
      fixed: ["fortitude", "fight"],
      choose: 4,
      chooseFrom: [
        "acrobatics",
        "animalHandling",
        "athletics",
        "deception",
        "stealth",
        "initiative",
        "intimidation",
        "craft",
        "perception",
        "aim",
        "reflexes",
      ],
    },
    proficiencies: [],
    sourcePage: 82,
  },
  noble: {
    id: "noble",
    source: SOURCE_BASE_BOOK,
    name: "Nobre",
    hitPoints: { initial: 16, perLevel: 4 },
    mana: { perLevel: 4 },
    trainedSkills: {
      fixed: ["will"],
      choose: 4,
      chooseGroups: [["diplomacy", "intimidation"]],
      chooseFrom: [
        "animalHandling",
        "diplomacy",
        "intimidation",
        "performance",
        "ride",
        "knowledge",
        "deception",
        "fortitude",
        "war",
        "initiative",
        "insight",
        "investigation",
        "gambling",
        "fight",
        "nobility",
        "craft",
        "perception",
        "aim",
      ],
    },
    proficiencies: ["martial-weapons", "heavy-armor", "shields"],
    sourcePage: 86,
  },
  paladin: {
    id: "paladin",
    source: SOURCE_BASE_BOOK,
    name: "Paladino",
    hitPoints: { initial: 20, perLevel: 5 },
    mana: { perLevel: 3 },
    firstLevelManaBonus: { attribute: "charisma", feature: "blessed" },
    trainedSkills: {
      fixed: ["fight", "will"],
      choose: 2,
      chooseFrom: [
        "animalHandling",
        "athletics",
        "ride",
        "medicine",
        "diplomacy",
        "fortitude",
        "war",
        "initiative",
        "insight",
        "nobility",
        "perception",
        "religion",
      ],
    },
    proficiencies: ["martial-weapons", "heavy-armor", "shields"],
    sourcePage: 90,
  },
};

export const classes: Readonly<Record<string, CharacterClass>> = Object.freeze({
  ...baseClasses,
  ...createClassVariants(baseClasses),
});
