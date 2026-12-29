import { deities } from "@/features/character-sheet/lib/rules/data/deities.ts";
import { equipmentItems } from "@/features/character-sheet/lib/rules/data/items.ts";

describe("features/character-sheet/lib/rules/data/items.ts", () => {
  describe("equipmentItems", () => {
    test("Itens litúrgicos citam uma divindade existente", () => {
      const broken = equipmentItems.filter(
        ({ category, deityId }) =>
          category === "liturgical" && !deities[deityId!],
      );
      expect(broken.map(({ id }) => id)).toEqual([]);
    });
  });
});
