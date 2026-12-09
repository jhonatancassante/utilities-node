import { deities } from "@/features/character-sheet/lib/rules/data/deities.js";
import { itemImprovements } from "@/features/character-sheet/lib/rules/data/item-improvements.js";
import { equipmentItems } from "@/features/character-sheet/lib/rules/data/items.js";
import { calculateEquipmentEffects } from "@/features/character-sheet/lib/rules/equipment-use.js";
import { validateItemImprovements } from "@/features/character-sheet/lib/rules/equipment.js";

const fromBook = equipmentItems.filter(
  ({ source }) => source === "deuses-de-arton",
);

describe("equipamentos religiosos de Deuses de Arton", () => {
  test("têm id único, página e descrição do efeito", () => {
    expect(new Set(equipmentItems.map(({ id }) => id)).size).toBe(
      equipmentItems.length,
    );
    expect(fromBook.length).toBeGreaterThan(80);
    expect(
      fromBook.filter(({ sourcePage, effect }) => !sourcePage || !effect),
    ).toEqual([]);
  });

  test("itens litúrgicos pertencem a uma divindade existente", () => {
    const liturgical = fromBook.filter(
      ({ category }) => category === "liturgical",
    );

    expect(liturgical).toHaveLength(35);
    expect(liturgical.filter(({ deityId }) => !deities[deityId])).toEqual([]);
  });

  test("as cinco melhorias religiosas respeitam categorias e Inscrito", () => {
    const ids = ["canonical", "conduit", "devoted", "diligent", "inscribed"];

    for (const id of ids) {
      expect(itemImprovements.find((entry) => entry.id === id)).toBeTruthy();
    }
    expect(
      validateItemImprovements({
        itemCategory: "weapon",
        improvementIds: ["devoted"],
      }).errors.join(" "),
    ).toContain("exige a melhoria");
    expect(
      validateItemImprovements({
        itemCategory: "weapon",
        improvementIds: ["conduit"],
      }).errors,
    ).toEqual([]);
    expect(
      validateItemImprovements({
        itemCategory: "clothing",
        improvementIds: ["conduit"],
      }).errors.length,
    ).toBeGreaterThan(0);
  });

  test("bônus de perícia dos itens entram no cálculo (anel só para clérigo/frade)", () => {
    const equipment = {
      items: [
        { type: "item", id: "ecclesiastical-ring", quantity: 1, inUse: true },
        { type: "item", id: "draconic-bones", quantity: 1, inUse: true },
      ],
    };
    const cleric = calculateEquipmentEffects({
      equipment,
      classIds: ["cleric"],
    });
    const warrior = calculateEquipmentEffects({
      equipment,
      classIds: ["warrior"],
    });

    expect(cleric.skillBonuses).toMatchObject({
      diplomacy: -1,
      intimidation: 5,
    });
    expect(warrior.skillBonuses).toMatchObject({
      diplomacy: -2,
      intimidation: 4,
    });
  });

  test("sandálias dão +1 PM só a conjuradores divinos", () => {
    const equipment = {
      items: [{ type: "item", id: "sandals", quantity: 1, inUse: true }],
    };

    expect(
      calculateEquipmentEffects({ equipment, classIds: ["friar"] }).manaBonus,
    ).toBe(1);
    expect(
      calculateEquipmentEffects({ equipment, classIds: ["wizard"] }).manaBonus,
    ).toBe(0);
  });
});
