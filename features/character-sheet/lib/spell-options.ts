import {
  spells,
  type Spell,
} from "@/features/character-sheet/lib/rules/data/spells/index.ts";

// Magias em ordem alfabética (pt-BR) para as listas de seleção da ficha.
export const spellsByName = [...spells].sort((a, b) =>
  a.name.localeCompare(b.name, "pt-BR"),
);

// Opções de magia para o seletor com selo de fonte. Magias repetidas (arcana e
// divina) aparecem uma vez; `isDisabled` bloqueia as já escolhidas em outro campo.
export function toSpellChoiceOptions(
  spellList: readonly Spell[],
  isDisabled: (spell: Spell) => boolean = () => false,
) {
  const seen = new Set<string>();

  return spellList
    .filter(({ id }) => !seen.has(id) && seen.add(id))
    .map((spell) => ({
      id: spell.id,
      name: `${spell.name} (${spell.circle}º círculo)`,
      group: `${spell.circle}º círculo`,
      source: spell.source,
      description: spell.description,
      disabled: isDisabled(spell),
    }));
}
