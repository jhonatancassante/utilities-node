import type { AttributeId } from "./attributes.ts";

export type Skill = {
  id: string;
  name: string;
  attribute: AttributeId;
  armorPenalty?: boolean;
  armorPenaltyUses?: string[];
  trainedOnly?: boolean;
  trainedOnlyUses?: string[];
  resistance?: boolean;
  specialization?: boolean;
};

// Bônus por perícia (id da perícia para o valor).
export type SkillBonuses = Record<string, number>;

export const skills: Readonly<Record<string, Skill>> = Object.freeze({
  acrobatics: {
    id: "acrobatics",
    name: "Acrobacia",
    attribute: "dexterity",
    armorPenalty: true,
    trainedOnlyUses: ["soften-fall", "quick-stand", "squeeze-through"],
  },
  animalHandling: {
    id: "animalHandling",
    name: "Adestramento",
    attribute: "charisma",
    trainedOnly: true,
  },
  athletics: {
    id: "athletics",
    name: "Atletismo",
    attribute: "strength",
    armorPenaltyUses: ["swimming"],
  },
  performance: {
    id: "performance",
    name: "Atuação",
    attribute: "charisma",
    trainedOnly: true,
  },
  ride: { id: "ride", name: "Cavalgar", attribute: "dexterity" },
  knowledge: {
    id: "knowledge",
    name: "Conhecimento",
    attribute: "intelligence",
    trainedOnly: true,
  },
  medicine: {
    id: "medicine",
    name: "Cura",
    attribute: "wisdom",
    trainedOnlyUses: ["extended-care", "necropsy", "treatment"],
  },
  diplomacy: { id: "diplomacy", name: "Diplomacia", attribute: "charisma" },
  deception: { id: "deception", name: "Enganação", attribute: "charisma" },
  fortitude: {
    id: "fortitude",
    name: "Fortitude",
    attribute: "constitution",
    resistance: true,
  },
  stealth: {
    id: "stealth",
    name: "Furtividade",
    attribute: "dexterity",
    armorPenalty: true,
  },
  war: {
    id: "war",
    name: "Guerra",
    attribute: "intelligence",
    trainedOnly: true,
  },
  initiative: { id: "initiative", name: "Iniciativa", attribute: "dexterity" },
  intimidation: {
    id: "intimidation",
    name: "Intimidação",
    attribute: "charisma",
  },
  insight: {
    id: "insight",
    name: "Intuição",
    attribute: "wisdom",
    trainedOnlyUses: ["premonition"],
  },
  investigation: {
    id: "investigation",
    name: "Investigação",
    attribute: "intelligence",
  },
  gambling: {
    id: "gambling",
    name: "Jogatina",
    attribute: "charisma",
    trainedOnly: true,
  },
  thievery: {
    id: "thievery",
    name: "Ladinagem",
    attribute: "dexterity",
    trainedOnly: true,
    armorPenalty: true,
  },
  fight: { id: "fight", name: "Luta", attribute: "strength" },
  mysticism: {
    id: "mysticism",
    name: "Misticismo",
    attribute: "intelligence",
    trainedOnly: true,
  },
  nobility: {
    id: "nobility",
    name: "Nobreza",
    attribute: "intelligence",
    trainedOnly: true,
  },
  craft: {
    id: "craft",
    name: "Ofício",
    attribute: "intelligence",
    trainedOnly: true,
    specialization: true,
  },
  perception: { id: "perception", name: "Percepção", attribute: "wisdom" },
  piloting: {
    id: "piloting",
    name: "Pilotagem",
    attribute: "dexterity",
    trainedOnly: true,
  },
  aim: { id: "aim", name: "Pontaria", attribute: "dexterity" },
  reflexes: {
    id: "reflexes",
    name: "Reflexos",
    attribute: "dexterity",
    resistance: true,
  },
  religion: {
    id: "religion",
    name: "Religião",
    attribute: "wisdom",
    trainedOnly: true,
  },
  survival: {
    id: "survival",
    name: "Sobrevivência",
    attribute: "wisdom",
    trainedOnlyUses: ["tracking"],
  },
  will: { id: "will", name: "Vontade", attribute: "wisdom", resistance: true },
});
