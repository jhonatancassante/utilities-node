import { deities } from "@/features/character-sheet/lib/rules/data/deities.js";
import { itemImprovements } from "@/features/character-sheet/lib/rules/data/item-improvements.js";
import { equipmentItems } from "@/features/character-sheet/lib/rules/data/items.js";
import { calculateEquipmentEffects } from "@/features/character-sheet/lib/rules/equipment-use.js";
import {
  calculateEquipmentLoad,
  validateItemImprovements,
} from "@/features/character-sheet/lib/rules/equipment.js";

const fromBook = equipmentItems.filter(
  ({ source }) => source === "deuses-de-arton",
);

describe("features/character-sheet/lib/rules/equipment.js", () => {
  describe(".validateItemImprovements()", () => {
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
        calculateEquipmentEffects({ equipment, classIds: ["wizard"] })
          .manaBonus,
      ).toBe(0);
    });
  });

  describe(".calculateEquipmentLoad()", () => {
    const worn = (id) => ({ type: "item", id, quantity: 1, inUse: true });
    const carried = (id) => ({ type: "item", id, quantity: 1, inUse: false });
    const compute = (items, deityId) =>
      calculateEquipmentEffects({
        equipment: { items },
        deityId,
        hasDeity: true,
      });

    test("veste de Marah dá Carisma +1 e Defesa +2 só a devotos de Marah", () => {
      const devotee = compute([worn("diaphanous-veil")], "marah");
      expect(devotee.attributeBonuses).toEqual({ charisma: 1 });
      expect(devotee.defenseBonus).toBe(2);
      expect(devotee.skillBonuses.reflexes).toBe(2);

      const other = compute([worn("diaphanous-veil")], "khalmyr");
      expect(other.attributeBonuses).toEqual({});
      expect(other.defenseBonus).toBe(0);
      expect(other.skillBonuses.reflexes).toBe(2);
    });

    test("Ossos Dracônicos dão Força e Carisma +2 a devotos de Kallyadranoch", () => {
      const effects = compute([worn("draconic-bones")], "kallyadranoch");
      expect(effects.attributeBonuses).toEqual({ strength: 2, charisma: 2 });
      expect(effects.skillBonuses.intimidation).toBe(4);
    });

    test("itens em posse valem sem estar em uso, mas só para o devoto", () => {
      expect(
        compute([carried("posthumous-pyre")], "thyatis").attributeBonuses,
      ).toEqual({ wisdom: 1 });
      expect(
        compute([carried("posthumous-pyre")], "marah").attributeBonuses,
      ).toEqual({});
      expect(
        compute([carried("generosity-wand")], "wynna").combat.damageReduction,
      ).toBe(5);
      expect(compute([], "wynna").combat.damageReduction).toBe(0);
    });

    test("alabarda de Lin-Wu dá +5 em Iniciativa a devotos e ocupa duas mãos", () => {
      const effects = compute([worn("courage-halberd")], "linwu");
      expect(effects.skillBonuses.initiative).toBe(5);
      expect(effects.handsUsed).toBe(2);
      expect(
        compute([worn("courage-halberd")], "khalmyr").skillBonuses.initiative,
      ).toBeUndefined();
    });

    test("o limite de itens vestidos continua valendo", () => {
      const effects = compute(
        [
          worn("flower-crown"),
          worn("restless-boots"),
          worn("diaphanous-veil"),
          worn("draconic-bones"),
          worn("night-dress"),
        ],
        "allihanna",
      );
      expect(effects.wornCount).toBe(5);
      expect(effects.warnings).toHaveLength(1);
    });

    test("a carga usa a Força somada aos bônus de devoção", () => {
      const base = { attributes: { strength: 0 }, deityId: "kallyadranoch" };
      const withBones = calculateEquipmentLoad({
        ...base,
        equipment: { items: [worn("draconic-bones")] },
      });
      const without = calculateEquipmentLoad({
        ...base,
        equipment: { items: [] },
      });
      expect(withBones.carryingCapacity - without.carryingCapacity).toBe(4);
      expect(withBones.itemAttributeBonuses.strength).toBe(2);
    });
  });
});
