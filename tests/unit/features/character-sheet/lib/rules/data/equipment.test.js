import { armors } from "@/features/character-sheet/lib/rules/data/armors.js";
import { itemImprovements } from "@/features/character-sheet/lib/rules/data/item-improvements.js";
import { specialMaterials } from "@/features/character-sheet/lib/rules/data/special-materials.js";
import { weapons } from "@/features/character-sheet/lib/rules/data/weapons.js";

const weaponById = Object.fromEntries(
  weapons.map((weapon) => [weapon.id, weapon]),
);

describe("features/character-sheet/lib/rules/data/equipment.js", () => {
  describe("weapons", () => {
    test("Cobre as quatro proficiências de arma", () => {
      for (const proficiency of ["simple", "martial", "exotic", "firearms"]) {
        expect(
          weapons.some((weapon) => weapon.proficiency === proficiency),
        ).toBe(true);
      }
    });

    test("Mantém dados mecânicos de uma arma de referência", () => {
      expect(weaponById.greatsword).toMatchObject({
        damage: "2d6",
        critical: "19",
        price: 50,
      });
    });

    test("Registra regras especiais de armas arremessadas e de recarga", () => {
      expect(weaponById.dagger).toMatchObject({
        thrown: true,
        alternateAttackAttribute: "dexterity",
      });
      expect(weaponById["light-crossbow"].reloadAction).toBe("movement");
      expect(weaponById.net.specialRules).toMatchObject({
        hitEffect: "entangled",
        escapeDifficultyClass: 20,
      });
    });
  });

  describe("armors", () => {
    test("Distingue armaduras leves, pesadas e escudos", () => {
      for (const category of ["light", "heavy", "shield"]) {
        expect(armors.some((armor) => armor.category === category)).toBe(true);
      }
    });
  });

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
