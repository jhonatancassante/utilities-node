import {
  getSpellSource,
  spellsByName,
  toSpellChoiceOptions,
} from "@/features/character-sheet/lib/spell-options.js";
import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.js";

describe("features/character-sheet/lib/spell-options.js", () => {
  describe("spellsByName", () => {
    test("Lista as magias em ordem alfabética (pt-BR)", () => {
      const names = spellsByName.map(({ name }) => name);

      expect(names).toEqual(
        [...names].sort((a, b) => a.localeCompare(b, "pt-BR")),
      );
    });

    test("Mantém todas as magias e não altera a lista original", () => {
      expect(spellsByName).toHaveLength(spells.length);
      expect(spellsByName).not.toBe(spells);
    });
  });

  describe(".getSpellSource()", () => {
    test("Informa a fonte de uma magia pelo id", () => {
      expect(getSpellSource("arma-espiritual")).toBe("livro-base");
      expect(getSpellSource("inexistente")).toBeUndefined();
    });
  });

  describe(".toSpellChoiceOptions()", () => {
    const list = [
      { id: "a", name: "Alarme", circle: 1, source: "livro-base" },
      { id: "a", name: "Alarme", circle: 1, source: "livro-base" },
      { id: "b", name: "Névoa", circle: 2, source: "livro-base" },
    ];

    test("Monta o nome com o círculo, mantém a fonte e remove repetidas", () => {
      expect(toSpellChoiceOptions(list)).toEqual([
        {
          id: "a",
          name: "Alarme (1º círculo)",
          source: "livro-base",
          disabled: false,
        },
        {
          id: "b",
          name: "Névoa (2º círculo)",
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
