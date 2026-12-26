import { races } from "@/features/character-sheet/lib/rules/data/races.js";
import { resolveDuende } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/races.js";

describe("features/character-sheet/lib/rules/data/books/herois-de-arton/races.js", () => {
  describe(".resolveDuende()", () => {
    test("Com cada tamanho, define deslocamento e penalidade de atributo", () => {
      const resolve = (duendeSize) =>
        resolveDuende(races.duende, { duendeSize });

      expect(resolve("tiny")).toMatchObject({
        attributeModifiers: { strength: -1 },
        traits: { size: "tiny", movement: 6 },
      });
      expect(resolve("large").attributeModifiers).toEqual({ dexterity: -1 });
      expect(resolve("medium").attributeModifiers).toEqual({});
      expect(resolve("medium").traits).toMatchObject({ movement: 9 });
      expect(resolve("medium").traits.size).toBeUndefined();
    });

    test("Sem tamanho escolhido, devolve a raça como está", () => {
      expect(resolveDuende(races.duende, {})).toBe(races.duende);
    });
  });
});
