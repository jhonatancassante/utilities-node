import { resolveSummaryAttributes } from "@/features/character-sheet/lib/creation-view.js";

const complete = {
  strength: 1,
  dexterity: 0,
  constitution: 2,
  intelligence: 0,
  wisdom: 3,
  charisma: -1,
};

describe("features/character-sheet/lib/creation-view.js", () => {
  describe(".resolveSummaryAttributes()", () => {
    test("Prefere os atributos da evolução quando estão completos", () => {
      const evolved = { ...complete, strength: 2 };

      expect(resolveSummaryAttributes(evolved, complete)).toBe(evolved);
    });

    test("Ignora o objeto vazio devolvido pela evolução de uma criação inválida", () => {
      expect(resolveSummaryAttributes({}, complete)).toBe(complete);
    });

    test("Devolve nulo quando nenhum conjunto está completo", () => {
      expect(
        resolveSummaryAttributes({}, undefined, { strength: 1 }),
      ).toBeNull();
    });
  });
});
