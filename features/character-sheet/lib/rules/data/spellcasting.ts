import { classVariantDefinitions } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/class-variants.js";

export const spellManaCosts = Object.freeze({
  1: 1,
  2: 3,
  3: 6,
  4: 10,
  5: 15,
});

const baseSpellcastingRules = {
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
          baseSpellcastingRules[definition.spellcastingFrom],
      ]),
  ),
});
