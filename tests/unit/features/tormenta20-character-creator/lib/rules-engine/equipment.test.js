import { armors } from "@/features/tormenta20-character-creator/lib/rules-engine/data/armors.js";
import {
  itemImprovements,
  superiorItemDifficultyIncreases,
  superiorItemPriceIncreases,
} from "@/features/tormenta20-character-creator/lib/rules-engine/data/item-improvements.js";
import { equipmentItems } from "@/features/tormenta20-character-creator/lib/rules-engine/data/items.js";
import { ammunition } from "@/features/tormenta20-character-creator/lib/rules-engine/data/ammunition.js";
import { specialMaterials } from "@/features/tormenta20-character-creator/lib/rules-engine/data/special-materials.js";
import { weapons } from "@/features/tormenta20-character-creator/lib/rules-engine/data/weapons.js";

describe("catálogo de equipamentos de Tormenta20", () => {
  test("disponibiliza armas simples, marciais, exóticas e de fogo", () => {
    expect(weapons.some((weapon) => weapon.proficiency === "simple")).toBe(
      true,
    );
    expect(weapons.some((weapon) => weapon.proficiency === "martial")).toBe(
      true,
    );
    expect(weapons.some((weapon) => weapon.proficiency === "exotic")).toBe(
      true,
    );
    expect(weapons.some((weapon) => weapon.proficiency === "firearms")).toBe(
      true,
    );
  });

  test("mantém dados mecânicos e preços das armas", () => {
    const greatsword = weapons.find((weapon) => weapon.id === "greatsword");

    expect(greatsword.damage).toBe("2d6");
    expect(greatsword.critical).toBe("19");
    expect(greatsword.price).toBe(50);
  });

  test("distingue armaduras leves, pesadas e escudos", () => {
    expect(armors.filter((armor) => armor.category === "light")).toHaveLength(
      5,
    );
    expect(armors.filter((armor) => armor.category === "heavy")).toHaveLength(
      5,
    );
    expect(armors.filter((armor) => armor.category === "shield")).toHaveLength(
      2,
    );
  });
});


describe("regras complementares de equipamentos de Tormenta20 v1.3", () => {
  test("mantém os catálogos completos e sem identificadores duplicados", () => {
    const catalogs = [
      weapons,
      armors,
      equipmentItems,
      ammunition,
      itemImprovements,
      specialMaterials,
    ];

    expect(weapons).toHaveLength(40);
    expect(armors).toHaveLength(12);
    expect(equipmentItems).toHaveLength(121);
    expect(ammunition).toHaveLength(4);
    expect(itemImprovements).toHaveLength(29);
    expect(specialMaterials).toHaveLength(6);

    for (const catalog of catalogs) {
      expect(new Set(catalog.map(({ id }) => id)).size).toBe(catalog.length);
    }
  });

  test("confere os preços e CDs adicionais de itens superiores", () => {
    expect(superiorItemPriceIncreases).toEqual({
      1: 300,
      2: 3000,
      3: 9000,
      4: 18000,
    });
    expect(superiorItemDifficultyIncreases).toEqual({
      1: 5,
      2: 10,
      3: 15,
      4: 20,
    });
  });

  test("inclui o alcance de Ataque Furtivo na melhoria Mira Telescópica", () => {
    const telescopicSight = itemImprovements.find(
      ({ id }) => id === "telescopic-sight",
    );

    expect(telescopicSight.effect).toMatchObject({
      rangeStep: 1,
      sneakAttackRange: "medium",
    });
    expect(telescopicSight.effectDescription).toContain(
      "alcance do Ataque Furtivo para médio",
    );
  });

  test("preserva as regras de compatibilidade da Madeira Tollon", () => {
    const tollonWood = specialMaterials.find(({ id }) => id === "tollon-wood");

    expect(tollonWood.compatibleWeaponIds).toEqual([
      "shortbow",
      "longbow",
      "quarterstaff",
      "club",
      "spear",
      "pike",
      "greatclub",
    ]);
    expect(tollonWood.compatibleShieldIds).toEqual(["light-shield"]);
    expect(tollonWood.additionalPrice.lightArmor).toBeNull();
    expect(tollonWood.additionalPrice.heavyArmor).toBeNull();
  });
});
