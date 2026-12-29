import {
  getDivineChallenge,
  maxDivineGifts,
} from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/divine-gifts.ts";

describe("features/character-sheet/lib/rules/data/books/deuses-de-arton/divine-gifts.ts", () => {
  describe(".maxDivineGifts()", () => {
    test("Com o dobro do status divino, sem valor negativo", () => {
      expect([-1, 0, 1, 5].map(maxDivineGifts)).toEqual([0, 0, 2, 10]);
    });
  });

  describe(".getDivineChallenge()", () => {
    test("Com todos os totais possíveis da rolagem mais o status", () => {
      for (let status = 1; status <= 5; status += 1) {
        for (let roll = 1; roll <= 10; roll += 1) {
          expect(getDivineChallenge(roll, status)).toBeDefined();
        }
      }
    });

    test("Com totais nos limites das faixas", () => {
      expect(getDivineChallenge(4, 2)!.id).toBe("none");
      expect(getDivineChallenge(5, 2)!.id).toBe("supplications");
      expect(getDivineChallenge(9, 5)!.id).toBe("curse");
    });
  });
});
