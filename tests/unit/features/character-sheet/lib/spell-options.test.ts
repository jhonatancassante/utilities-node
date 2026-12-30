import {
  spells,
  type Spell,
} from "@/features/character-sheet/lib/rules/data/spells/index.ts";
import {
  spellsByName,
  toSpellChoiceOptions,
} from "@/features/character-sheet/lib/spell-options.ts";

describe("features/character-sheet/lib/spell-options.ts", () => {
  describe("spellsByName", () => {
    test("Em ordem alfabética (pt-BR), sem alterar o catálogo", () => {
      const names = spellsByName.map(({ name }) => name);

      expect(names).toEqual(
        [...names].sort((a, b) => a.localeCompare(b, "pt-BR")),
      );
      expect(spellsByName).not.toBe(spells);
    });
  });

  describe(".toSpellChoiceOptions()", () => {
    const list = [
      { id: "a", name: "Alarme", circle: 1, source: "livro-base" },
      { id: "a", name: "Alarme", circle: 1, source: "livro-base" },
      { id: "b", name: "Névoa", circle: 2, source: "livro-base" },
    ] as Spell[];

    test("Monta o nome com o círculo, mantém a fonte e remove repetidas", () => {
      expect(toSpellChoiceOptions(list)).toEqual([
        {
          id: "a",
          name: "Alarme (1º círculo)",
          group: "1º círculo",
          source: "livro-base",
          disabled: false,
        },
        {
          id: "b",
          name: "Névoa (2º círculo)",
          group: "2º círculo",
          source: "livro-base",
          disabled: false,
        },
      ]);
    });

    test("Desabilita as magias indicadas pela função", () => {
      const options = toSpellChoiceOptions(list, ({ id }) => id === "b");

      expect(options.map(({ disabled }) => disabled)).toEqual([false, true]);
    });
  });
});
