import {
  getSpellSource,
  spellsByName,
} from "@/features/character-sheet/lib/spell-options.js";
import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.js";

describe("features/character-sheet/lib/spell-options.js", () => {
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

  test("Informa a fonte de uma magia pelo id", () => {
    expect(getSpellSource("arma-espiritual")).toBe("livro-base");
    expect(getSpellSource("inexistente")).toBeUndefined();
  });
});
