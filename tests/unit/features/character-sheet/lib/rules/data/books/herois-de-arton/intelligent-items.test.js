import {
  calculateIntelligentItemEgo,
  calculateIntelligentItemMana,
  findIntelligentItemPower,
  intelligentItemCapabilities,
  intelligentItemMajorPowers,
  intelligentItemMinorPowers,
} from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/intelligent-items.js";

describe("features/character-sheet/lib/rules/data/books/herois-de-arton/intelligent-items.js", () => {
  describe(".findIntelligentItemPower()", () => {
    test("Com todos os resultados do d% em cada tabela", () => {
      const rolls = Array.from({ length: 100 }, (_, index) => index + 1);
      for (const table of [
        intelligentItemCapabilities,
        intelligentItemMajorPowers,
        intelligentItemMinorPowers,
      ]) {
        expect(
          rolls.filter(
            (roll) => findIntelligentItemPower(table, roll) === null,
          ),
        ).toEqual([]);
      }
      expect(
        findIntelligentItemPower(intelligentItemMinorPowers, 101),
      ).toBeNull();
    });
  });

  describe(".calculateIntelligentItemEgo()", () => {
    test("Com atributos, poderes e fala", () => {
      // Exemplo do livro: maior, 3 menores, 1 maior, Int 3/Sab 4/Car 0, fala.
      expect(
        calculateIntelligentItemEgo({
          category: "major",
          attributes: { intelligence: 3, wisdom: 4, charisma: 0 },
          minorPowers: 3,
          majorPowers: 1,
          communication: "speech",
        }),
      ).toBe(28);
    });

    test("Com categoria inválida", () => {
      expect(() =>
        calculateIntelligentItemEgo({ category: "nada", attributes: {} }),
      ).toThrow("Categoria de item inteligente inválida: nada");
    });
  });

  describe(".calculateIntelligentItemMana()", () => {
    test("Com nível da categoria somado aos atributos mentais", () => {
      expect(
        calculateIntelligentItemMana({
          category: "artifact",
          attributes: { intelligence: 5, wisdom: 2, charisma: 4 },
        }),
      ).toBe(31);
    });
  });
});
