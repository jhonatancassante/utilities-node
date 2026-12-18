import { itemImprovements } from "@/features/character-sheet/lib/rules/data/item-improvements.js";
import { specialMaterials } from "@/features/character-sheet/lib/rules/data/special-materials.js";

describe("features/character-sheet/lib/rules/data/equipment.js", () => {
  describe("weapons", () => {});

  describe("armors", () => {});

  describe("specialMaterials", () => {
    test("Madeira Tollon não existe para armaduras e só serve a armas e escudos compatíveis", () => {
      const tollonWood = specialMaterials.find(
        ({ id }) => id === "tollon-wood",
      );

      expect(tollonWood.additionalPrice.lightArmor).toBeNull();
      expect(tollonWood.additionalPrice.heavyArmor).toBeNull();
      expect(tollonWood.compatibleShieldIds).toEqual(["light-shield"]);
      expect(tollonWood.compatibleWeaponIds).toContain("longbow");
    });
  });

  describe("itemImprovements", () => {
    test("Mira Telescópica aumenta o alcance do Ataque Furtivo", () => {
      const telescopicSight = itemImprovements.find(
        ({ id }) => id === "telescopic-sight",
      );

      expect(telescopicSight.effect).toMatchObject({
        rangeStep: 1,
        sneakAttackRange: "medium",
      });
    });
  });
});
