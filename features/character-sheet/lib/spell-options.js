import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.js";

// Magias em ordem alfabética (pt-BR) para as listas de seleção da ficha.
export const spellsByName = [...spells].sort((a, b) =>
  a.name.localeCompare(b.name, "pt-BR"),
);

const spellsById = new Map(spellsByName.map((spell) => [spell.id, spell]));

export function getSpellSource(spellId) {
  return spellsById.get(spellId)?.source;
}

// Opções de magia para o seletor com selo de fonte. Magias repetidas (arcana e
// divina) aparecem uma vez; `isDisabled` bloqueia as já escolhidas em outro campo.
export function toSpellChoiceOptions(spellList, isDisabled = () => false) {
  const seen = new Set();

  return spellList
    .filter(({ id }) => !seen.has(id) && seen.add(id))
    .map((spell) => ({
      id: spell.id,
      name: `${spell.name} (${spell.circle}º círculo)`,
      source: spell.source,
      description: spell.description,
      disabled: isDisabled(spell),
    }));
}
