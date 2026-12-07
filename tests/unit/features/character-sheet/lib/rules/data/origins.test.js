import { originStartingEquipment } from "@/features/character-sheet/lib/rules/data/origin-equipment.js";
import { origins } from "@/features/character-sheet/lib/rules/data/origins.js";
import { originPowers } from "@/features/character-sheet/lib/rules/data/origin-powers.js";

describe("features/character-sheet/lib/rules/data/origins.js", () => {
  describe("origins", () => {
    test("Toda origem tem equipamento inicial e vice-versa", () => {
      expect(Object.keys(originStartingEquipment).sort()).toEqual(
        origins.map(({ id }) => id).sort(),
      );
    });

    test("Todo poder de origem é concedido por alguma origem", () => {
      for (const powerId of Object.keys(originPowers)) {
        expect(origins.some((origin) => origin.powers.includes(powerId))).toBe(
          true,
        );
      }
    });
  });
});
