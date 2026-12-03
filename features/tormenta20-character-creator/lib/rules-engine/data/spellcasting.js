export const spellcastingRules = Object.freeze({
  arcanist: {
    type: "arcane",
    attributeByPath: {
      bruxo: "intelligence",
      feiticeiro: "charisma",
      mago: "intelligence",
    },
    circleLevels: { 1: 1, 2: 5, 3: 9, 4: 13, 5: 17 },
    startingSpells: 3,
    learning: "every-level",
    paths: {
      bruxo: { requiresFocus: true },
      feiticeiro: { learning: "odd-levels-after-first", hasBloodline: true },
      mago: {
        startingSpells: 4,
        extraSpellOnNewCircle: true,
        preparedFraction: 0.5,
        requiresGrimoire: true,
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
  },
  cleric: {
    type: "divine",
    attribute: "wisdom",
    circleLevels: { 1: 1, 2: 5, 3: 9, 4: 13, 5: 17 },
    startingSpells: 3,
    learning: "every-level",
  },
  druid: {
    type: "divine",
    attribute: "wisdom",
    circleLevels: { 1: 1, 2: 6, 3: 10, 4: 14 },
    startingSpells: 2,
    learning: "even-levels",
    allowedSchools: 3,
  },
});
