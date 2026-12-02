export const generalPowers = Object.freeze({
  armored: {
    id: "armored",
    name: "Encouraçado",
    category: "combat",
    requirements: {
      proficiency: "heavy-armor",
    },
    sourcePage: 125,
  },
  impregnable: {
    id: "impregnable",
    name: "Inexpugnável",
    category: "combat",
    requirements: {
      all: [
        { power: "armored" },
        { minLevel: 6 },
      ],
    },
    sourcePage: 127,
  },
  combatDefense: {
    id: "combatDefense",
    name: "Combate Defensivo",
    category: "combat",
    requirements: {
      attribute: "intelligence",
      minimum: 1,
    },
    sourcePage: 124,
  },
  improvedDodge: {
    id: "improvedDodge",
    name: "Esquiva",
    category: "combat",
    requirements: {
      attribute: "dexterity",
      minimum: 1,
    },
    sourcePage: 125,
  },
});
