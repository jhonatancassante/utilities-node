export const races = Object.freeze({
  human: {
    id: "human",
    name: "Humano",
    attributeModifiers: {},
    flexibleBonuses: {
      count: 3,
      allowedAttributes: ["strength", "dexterity", "constitution", "intelligence", "wisdom", "charisma"],
    },
    sourcePage: 18,
  },
  dwarf: { id: "dwarf", name: "Anão", attributeModifiers: { constitution: 2, wisdom: 1, dexterity: -1 }, sourcePage: 18 },
  dahllan: { id: "dahllan", name: "Dahllan", attributeModifiers: { wisdom: 2, dexterity: 1, intelligence: -1 }, sourcePage: 18 },
  elf: { id: "elf", name: "Elfo", attributeModifiers: { intelligence: 2, dexterity: 1, constitution: -1 }, sourcePage: 18 },
  goblin: { id: "goblin", name: "Goblin", attributeModifiers: { dexterity: 2, intelligence: 1, charisma: -1 }, sourcePage: 18 },
  lefou: {
    id: "lefou",
    name: "Lefou",
    attributeModifiers: { charisma: -1 },
    flexibleBonuses: {
      count: 3,
      allowedAttributes: ["strength", "dexterity", "constitution", "intelligence", "wisdom"],
    },
    sourcePage: 18,
  },
  minotaur: { id: "minotaur", name: "Minotauro", attributeModifiers: { strength: 2, constitution: 1, wisdom: -1 }, sourcePage: 18 },
  qareen: { id: "qareen", name: "Qareen", attributeModifiers: { charisma: 2, intelligence: 1, wisdom: -1 }, sourcePage: 18 },
  golem: { id: "golem", name: "Golem", attributeModifiers: { strength: 2, constitution: 1, charisma: -1 }, sourcePage: 18 },
  hynne: { id: "hynne", name: "Hynne", attributeModifiers: { dexterity: 2, charisma: 1, strength: -1 }, sourcePage: 18 },
  kliren: { id: "kliren", name: "Kliren", attributeModifiers: { intelligence: 2, charisma: 1, strength: -1 }, sourcePage: 18 },
  medusa: { id: "medusa", name: "Medusa", attributeModifiers: { dexterity: 2, charisma: 1 }, sourcePage: 18 },
  osteon: {
    id: "osteon",
    name: "Osteon",
    attributeModifiers: { constitution: -1 },
    flexibleBonuses: {
      count: 3,
      allowedAttributes: ["strength", "dexterity", "intelligence", "wisdom", "charisma"],
    },
    sourcePage: 18,
  },
  merfolk: {
    id: "merfolk",
    name: "Sereia/Tritão",
    attributeModifiers: {},
    flexibleBonuses: {
      count: 3,
      allowedAttributes: ["strength", "dexterity", "constitution", "intelligence", "wisdom", "charisma"],
    },
    sourcePage: 18,
  },
  sylph: { id: "sylph", name: "Sílfide", attributeModifiers: { charisma: 2, dexterity: 1, strength: -2 }, sourcePage: 18 },
  suraggel: {
    id: "suraggel",
    name: "Suraggel",
    attributeModifiers: {},
    alternativeAttributeSets: {
      aggelus: { wisdom: 2, charisma: 1 },
      sulfure: { dexterity: 2, intelligence: 1 },
    },
    sourcePage: 18,
  },
  trog: { id: "trog", name: "Trog", attributeModifiers: { constitution: 2, strength: 1, intelligence: -1 }, sourcePage: 18 },
});
