import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.js";

// Magias em ordem alfabética (pt-BR) para as listas de seleção da ficha.
export const spellsByName = [...spells].sort((a, b) =>
  a.name.localeCompare(b.name, "pt-BR"),
);

const spellsById = new Map(spellsByName.map((spell) => [spell.id, spell]));

export function getSpellSource(spellId) {
  return spellsById.get(spellId)?.source;
}
