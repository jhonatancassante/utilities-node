import { deities } from "@/features/character-sheet/lib/rules/data/deities.js";
import { equipmentItems } from "@/features/character-sheet/lib/rules/data/items.js";

describe("features/character-sheet/lib/rules/data/items.js", () => {
  describe("equipmentItems", () => {
    test("Itens litúrgicos citam uma divindade existente", () => {
      const broken = equipmentItems.filter(
        ({ category, deityId }) =>
          category === "liturgical" && !deities[deityId],
      );
      expect(broken.map(({ id }) => id)).toEqual([]);
    });
  });
});
