import {
  armors,
  type Armor,
} from "@/features/character-sheet/lib/rules/data/armors.ts";
import {
  calculateEquipmentEffects,
  describeEquipmentUse,
  getItemUseSlot,
  shiftDamageStep,
} from "@/features/character-sheet/lib/rules/equipment-use.ts";
import { calculateEquipmentLoad } from "@/features/character-sheet/lib/rules/equipment.ts";
import type {
  DraftEquipment,
  EquipmentEntry,
} from "@/features/character-sheet/lib/rules/creation-draft.ts";

const worn = (id: string): EquipmentEntry => ({
  type: "item",
  id,
  quantity: 1,
  inUse: true,
});
const armorById = (id: string) => armors.find((armor) => armor.id === id);

describe("features/character-sheet/lib/rules/equipment-use.ts", () => {
  describe(".shiftDamageStep()", () => {
    test("Com passos para cima e para baixo, como na tabela 3-2", () => {
      expect(shiftDamageStep("1d4", -1)).toBe("1d3");
      expect(shiftDamageStep("1d12", -2)).toBe("1d8");
      expect(shiftDamageStep("2d6", -1)).toBe("1d10");
      expect(shiftDamageStep("1d8", 1)).toBe("1d10");
      expect(shiftDamageStep("2d6", 1)).toBe("3d6");
      expect(shiftDamageStep("2d4", 2)).toBe("1d12");
    });

    test("Com o menor passo e com dado que a tabela não traz", () => {
      expect(shiftDamageStep("1", -1)).toBe("1");
      expect(shiftDamageStep("7d7", 1)).toBeNull();
    });
  });

  describe(".getItemUseSlot()", () => {
    test("Com item vestido, item empunhado e arma", () => {
      expect(
        getItemUseSlot({ type: "item", id: "bandana" } as EquipmentEntry),
      ).toEqual({
        slot: "worn",
        hands: 1,
      });
      expect(
        getItemUseSlot({ type: "item", id: "arcane-staff" } as EquipmentEntry),
      ).toEqual({
        slot: "held",
        hands: 2,
      });
      expect(
        getItemUseSlot({ type: "weapon", id: "greatsword" } as EquipmentEntry),
      ).toEqual({
        slot: "held",
        hands: 2,
      });
    });

    test("Com item sem benefício mecânico", () => {
      expect(
        getItemUseSlot({
          type: "item",
          id: "traveler-clothes",
        } as EquipmentEntry),
      ).toBeNull();
      expect(
        getItemUseSlot({ type: "item", id: "rope" } as EquipmentEntry),
      ).toBeNull();
    });

    test("Com item geral encantado", () => {
      const slot = (id: string) =>
        getItemUseSlot({
          type: "item",
          id,
          enchantmentIds: ["singing"],
        } as EquipmentEntry);
      expect(slot("traveler-clothes")).toEqual({ slot: "worn", hands: 1 });
      expect(slot("rope")).toEqual({ slot: "held", hands: 1 });
    });
  });

  describe(".calculateEquipmentEffects()", () => {
    test("Com itens vestidos em uso", () => {
      const result = calculateEquipmentEffects({
        equipment: { items: [worn("bandana"), worn("heavy-cape")] },
      });

      expect(result.skillBonuses).toEqual({ intimidation: 1, fortitude: 1 });
      expect(result.savingThrowBonuses).toEqual({
        fortitude: 1,
        reflexes: 0,
        will: 0,
      });
    });

    test("Com item que não está em uso", () => {
      const result = calculateEquipmentEffects({
        equipment: { items: [{ type: "item", id: "bandana", quantity: 1 }] },
      });

      expect(result.skillBonuses).toEqual({});
      expect(result.wornCount).toBe(0);
    });

    test("Com o quinto item vestido", () => {
      const items = [
        "bandana",
        "puffy-shirt",
        "flowing-cape",
        "heavy-cape",
        "herb-hat",
      ].map(worn);
      const result = calculateEquipmentEffects({ equipment: { items } });

      expect(result.wornCount).toBe(5);
      expect(result.skillBonuses.will).toBeUndefined();
      expect(result.warnings).toHaveLength(1);
    });

    test("Com Costas Largas e o quinto item vestido", () => {
      const items = [
        "bandana",
        "puffy-shirt",
        "flowing-cape",
        "heavy-cape",
        "herb-hat",
      ].map(worn);
      const result = calculateEquipmentEffects({
        equipment: { items },
        generalPowerIds: ["costas-largas"],
      });

      expect(result.skillBonuses.will).toBe(1);
      expect(result.warnings).toEqual([]);
    });

    test("Com item que exige devoção", () => {
      const equipment = { items: [worn("holy-symbol")] };

      expect(calculateEquipmentEffects({ equipment }).skillBonuses).toEqual({});
      expect(
        calculateEquipmentEffects({ equipment, hasDeity: true }).skillBonuses,
      ).toEqual({ fortitude: 1, reflexes: 1, will: 1 });
    });

    test("Com PM só para as classes do item", () => {
      const equipment = { items: [worn("arcane-hat")] };

      expect(
        calculateEquipmentEffects({ equipment, classIds: ["arcanist"] })
          .manaBonus,
      ).toBe(1);
      expect(
        calculateEquipmentEffects({ equipment, classIds: ["warrior"] })
          .manaBonus,
      ).toBe(0);
    });

    test("Com item que só vale para clérigo ou frade", () => {
      const equipment: Partial<DraftEquipment> = {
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

    test("Com item litúrgico usado por devoto e por outro personagem", () => {
      const effects = (deityId: string) =>
        calculateEquipmentEffects({
          equipment: { items: [worn("diaphanous-veil")] },
          deityId,
          hasDeity: true,
        });
      expect(effects("marah")).toMatchObject({
        attributeBonuses: { charisma: 1 },
        defenseBonus: 2,
        skillBonuses: { reflexes: 2 },
      });
      expect(effects("khalmyr")).toMatchObject({
        attributeBonuses: {},
        defenseBonus: 0,
        skillBonuses: { reflexes: 2 },
      });
    });

    test("Com item em posse do devoto, sem estar em uso", () => {
      const effects = (id: string, deityId: string) =>
        calculateEquipmentEffects({
          equipment: { items: [{ ...worn(id), inUse: false }] },
          deityId,
          hasDeity: true,
        });
      expect(effects("posthumous-pyre", "thyatis").attributeBonuses).toEqual({
        wisdom: 1,
      });
      expect(effects("posthumous-pyre", "marah").attributeBonuses).toEqual({});
      expect(effects("generosity-wand", "wynna").combat.damageReduction).toBe(
        5,
      );
    });

    test("Com efeitos próprios da armadura", () => {
      const effects = (id: string) =>
        calculateEquipmentEffects({ armor: armorById(id) });
      expect(effects("stone-armor").combat.damageReduction).toBe(2);
      expect(effects("lead-armor").combat.magicResistance).toBe(2);
      expect(effects("coin-mail").skillBonuses.diplomacy).toBe(2);
    });

    test("Com escudo que ocupa as duas mãos", () => {
      expect(
        calculateEquipmentEffects({ shield: armorById("wicker-shield") })
          .handsUsed,
      ).toBe(2);
    });

    test("Com mais de duas mãos ocupadas", () => {
      const result = calculateEquipmentEffects({
        equipment: {
          items: [
            { type: "weapon", id: "greatsword", quantity: 1, inUse: true },
          ],
        },
        shield: {
          id: "light-shield",
          name: "Escudo leve",
          category: "shield",
        } as Armor,
      });

      expect(result.handsUsed).toBe(3);
      expect(result.issues).toEqual([
        {
          field: "hands",
          message:
            "Montante (2 mãos) e Escudo leve (1 mão) ocupam 3 mãos; o limite é 2. Guarde um deles para continuar.",
        },
      ]);
      expect(result.errors).toEqual([result.issues[0]!.message]);
    });

    test("Com item que impõe penalidade de armadura", () => {
      const result = calculateEquipmentEffects({
        equipment: { items: [worn("long-coat")] },
      });

      expect(result.armorPenalty).toBe(-2);
    });
  });

  describe(".describeEquipmentUse()", () => {
    const load = calculateEquipmentLoad({
      attributes: {},
      equipment: { shieldId: "heavy-shield", items: [] },
    });

    test("Sem carga calculada", () => {
      expect(describeEquipmentUse()).toEqual([]);
    });

    test("Com e sem proficiência para atacar com o escudo", () => {
      const equipment = { items: [] };

      expect(
        describeEquipmentUse({
          load,
          equipment,
          proficiencies: ["martial-weapons"],
        }).join(" "),
      ).toContain("1d6 de impacto");
      expect(
        describeEquipmentUse({ load, equipment, proficiencies: [] }).join(" "),
      ).toContain("proficiência em armas marciais");
    });

    test("Com funda com e sem pedras", () => {
      const sling: EquipmentEntry = {
        type: "weapon",
        id: "sling",
        quantity: 1,
      };
      const noStones = describeEquipmentUse({
        load,
        equipment: { items: [sling] },
      }).join(" ");
      const withStones = describeEquipmentUse({
        load,
        equipment: {
          items: [sling, { type: "ammunition", id: "stones", quantity: 1 }],
        },
      }).join(" ");

      expect(noStones).toContain("dano 1d3");
      expect(withStones).toContain("dano 1d4");
    });
  });
});
