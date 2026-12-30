import { classVariantDefinitions } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/class-variants.ts";

import type { SpellSchool } from "@/features/character-sheet/lib/rules/constants.ts";
import type { AttributeId } from "./attributes.ts";
import type { SpellType } from "@/features/character-sheet/lib/rules/data/spells/index.ts";

// Regras próprias de cada caminho do Arcanista.
export type SpellcastingPathRules = {
  learning?: string;
  startingSpells?: number;
  extraSpellOnNewCircle?: boolean;
  preparedFraction?: number;
  requiresFocus?: boolean;
  focusDurability?: string;
  destroyedFocusStunRounds?: number;
  focusRecoveryDays?: number;
  focusRecoveryCost?: number;
  requiresBloodline?: boolean;
  bloodlineGrantsBasicHeritage?: boolean;
  requiresGrimoire?: boolean;
  studyMinutes?: number;
  preparationFrequency?: string;
  cannotChangePreparedWithoutStudy?: boolean;
};

export type SpellcastingRules = {
  type: SpellType;
  attribute?: AttributeId;
  attributeByPath?: Record<string, AttributeId>;
  // Nível de classe em que cada círculo é liberado.
  circleLevels: Record<number, number>;
  startingSpells: number;
  learning: "every-level" | "even-levels" | "none";
  allowedSchools?: number;
  extraSpells?: { type: SpellType; school: SpellSchool };
  excludedSchools?: SpellSchool[];
  fixedSchools?: SpellSchool[];
  minimumSchoolShare?: { school: SpellSchool; fraction: number };
  canCastInLightArmorWithoutCheck?: boolean;
  paths?: Record<string, SpellcastingPathRules>;
};

export const spellManaCosts: Readonly<Record<number, number>> = Object.freeze({
  1: 1,
  2: 3,
  3: 6,
  4: 10,
  5: 15,
});

const baseSpellcastingRules: { general: object } & Record<
  "arcanist" | "bard" | "cleric" | "friar" | "druid",
  SpellcastingRules
> = {
  general: {
    requiresFreeHand: true,
    requiresVerbalComponent: true,
    concentrationChecks: {
      damage: "damageTaken",
      difficult: "15 + spellManaCost",
      terrible: "20 + spellManaCost",
    },
    arcaneArmorCheck: "20 + spellManaCost + armorPenalty",
    maximumManaSpentPerSpell: "characterLevel + applicableBonuses",
    enhancementRules: {
      increasesAreCumulative: true,
      reductionsAreCumulative: false,
      minimumManaCost: 1,
      sameCharacteristicChangesDoNotStack: true,
      trickIsMutuallyExclusive: true,
      classSpellCirclePrerequisiteUsesLearningClass: true,
    },
  },
  arcanist: {
    type: "arcane",
    attributeByPath: {
      witch: "intelligence",
      sorcerer: "charisma",
      wizard: "intelligence",
    },
    circleLevels: { 1: 1, 2: 5, 3: 9, 4: 13, 5: 17 },
    startingSpells: 3,
    learning: "every-level",
    paths: {
      witch: {
        requiresFocus: true,
        focusDurability: "RD 10; PV = half maximum character PV",
        destroyedFocusStunRounds: 1,
        focusRecoveryDays: 7,
        focusRecoveryCost: 100,
      },
      sorcerer: {
        learning: "odd-levels-after-first",
        requiresBloodline: true,
        bloodlineGrantsBasicHeritage: true,
      },
      wizard: {
        startingSpells: 4,
        extraSpellOnNewCircle: true,
        preparedFraction: 0.5,
        requiresGrimoire: true,
        studyMinutes: 60,
        preparationFrequency: "once-per-day",
        cannotChangePreparedWithoutStudy: true,
      },
    },
  },
  bard: {
    type: "arcane",
    attribute: "charisma",
    circleLevels: { 1: 1, 2: 6, 3: 10, 4: 14 },
    startingSpells: 2,
    learning: "even-levels",
    allowedSchools: 3,
    canCastInLightArmorWithoutCheck: true,
  },
  cleric: {
    type: "divine",
    attribute: "wisdom",
    circleLevels: { 1: 1, 2: 5, 3: 9, 4: 13, 5: 17 },
    startingSpells: 3,
    learning: "every-level",
  },
  friar: {
    type: "divine",
    attribute: "wisdom",
    circleLevels: { 1: 1, 2: 5, 3: 9, 4: 13, 5: 17 },
    startingSpells: 3,
    learning: "every-level",
    canCastInLightArmorWithoutCheck: true,
  },
  druid: {
    type: "divine",
    attribute: "wisdom",
    circleLevels: { 1: 1, 2: 6, 3: 10, 4: 14 },
    startingSpells: 2,
    learning: "even-levels",
    allowedSchools: 3,
  },
};

// Variantes conjuram como a classe indicada ou com regras próprias.
// `general` são regras gerais, não de uma classe: ninguém o procura por id.
export const spellcastingRules = Object.freeze({
  ...baseSpellcastingRules,
  ...Object.fromEntries(
    classVariantDefinitions
      .filter(
        ({ spellcasting, spellcastingFrom }) =>
          spellcasting || spellcastingFrom,
      )
      .map((definition) => [
        definition.id,
        definition.spellcasting ||
          baseSpellcastingRules[definition.spellcastingFrom!],
      ]),
  ),
}) as Readonly<Record<string, SpellcastingRules>>;
