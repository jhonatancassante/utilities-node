import { ammunition } from "@/features/character-sheet/lib/rules/data/ammunition.js";
import { weapons } from "@/features/character-sheet/lib/rules/data/weapons.js";

describe("features/character-sheet/lib/rules/data/weapons.js", () => {
  describe("weapons", () => {
    test("Munição de cada arma existe no catálogo", () => {
      const ids = new Set(ammunition.map(({ id }) => id));
      expect(
        weapons
          .filter(({ ammunition: id }) => id && !ids.has(id))
          .map(({ id }) => id),
      ).toEqual([]);
    });
  });
});
