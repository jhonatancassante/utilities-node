import {
  calculateEquipmentEffects,
  describeEquipmentUse,
  getItemUseSlot,
  reduceDamageStep,
} from "@/features/character-sheet/lib/rules/equipment-use.js";
import { calculateEquipmentLoad } from "@/features/character-sheet/lib/rules/equipment.js";

const worn = (id) => ({ type: "item", id, quantity: 1, inUse: true });

describe("features/character-sheet/lib/rules/equipment-use.js", () => {
  describe(".reduceDamageStep()", () => {
    test("Reduz o dado em um passo", () => {
      expect(reduceDamageStep("1d4")).toBe("1d3");
      expect(reduceDamageStep("1d6")).toBe("1d4");
      expect(reduceDamageStep("1d12", 2)).toBe("1d8");
    });

    test("Não passa do menor passo e ignora dados desconhecidos", () => {
      expect(reduceDamageStep("1")).toBe("1");
      expect(reduceDamageStep("2d4")).toBeNull();
    });
  });

  describe(".getItemUseSlot()", () => {
    test("Identifica itens vestidos, empunhados e armas", () => {
      expect(getItemUseSlot({ type: "item", id: "bandana" })).toEqual({
        slot: "worn",
        hands: 1,
      });
      expect(getItemUseSlot({ type: "item", id: "arcane-staff" })).toEqual({
        slot: "held",
        hands: 2,
      });
      expect(getItemUseSlot({ type: "weapon", id: "greatsword" })).toEqual({
        slot: "held",
        hands: 2,
      });
    });

    test("Itens sem benefício mecânico não entram nos limites", () => {
      expect(
        getItemUseSlot({ type: "item", id: "traveler-clothes" }),
      ).toBeNull();
      expect(getItemUseSlot({ type: "item", id: "rope" })).toBeNull();
    });
  });

  describe(".calculateEquipmentEffects()", () => {
    test("Soma bônus de perícia e resistência de itens vestidos em uso", () => {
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

    test("Ignora itens que não estão marcados como em uso", () => {
      const result = calculateEquipmentEffects({
        equipment: { items: [{ type: "item", id: "bandana", quantity: 1 }] },
      });

      expect(result.skillBonuses).toEqual({});
      expect(result.wornCount).toBe(0);
    });

    test("O quinto item vestido não concede benefício", () => {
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

    test("Costas Largas libera um quinto item vestido", () => {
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

    test("Símbolo sagrado só vale para devotos", () => {
      const equipment = { items: [worn("holy-symbol")] };

      expect(calculateEquipmentEffects({ equipment }).skillBonuses).toEqual({});
      expect(
        calculateEquipmentEffects({ equipment, hasDeity: true }).skillBonuses,
      ).toEqual({ fortitude: 1, reflexes: 1, will: 1 });
    });

    test("Chapéu arcano dá +1 PM apenas a arcanistas", () => {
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

    test("Mais de duas mãos ocupadas é erro", () => {
      const result = calculateEquipmentEffects({
        equipment: {
          items: [
            { type: "weapon", id: "greatsword", quantity: 1, inUse: true },
          ],
        },
        shield: { id: "light-shield", name: "Escudo leve", category: "shield" },
      });

      expect(result.handsUsed).toBe(3);
      expect(result.errors[0]).toContain("3 mãos");
    });

    test("Casaco longo impõe penalidade de armadura de -2", () => {
      const result = calculateEquipmentEffects({
        equipment: { items: [worn("long-coat")] },
      });

      expect(result.armorPenalty).toBe(-2);
    });
  });

  describe("materiais em armadura e escudo (calculateEquipmentLoad)", () => {
    const load = (equipment) =>
      calculateEquipmentLoad({
        attributes: { strength: 0, intelligence: 0 },
        equipment: { items: [], ...equipment },
      });

    test("Adamante: RD 2 em armadura leve e RD 5 em pesada", () => {
      expect(
        load({ armorId: "leather-armor", armorMaterialId: "adamant" })
          .combatEffects.damageReduction,
      ).toBe(2);
      expect(
        load({ armorId: "full-plate", armorMaterialId: "adamant" })
          .combatEffects.damageReduction,
      ).toBe(5);
    });

    test("Efeitos de armadura e escudo são cumulativos", () => {
      const result = load({
        armorId: "leather-armor",
        armorMaterialId: "ruby-steel",
        shieldId: "light-shield",
        shieldMaterialId: "ruby-steel",
      });

      expect(result.combatEffects.ignoreExtraDamageChance).toBe(50);
    });

    test("Gelo eterno: redução de fogo", () => {
      expect(
        load({ armorId: "full-plate", armorMaterialId: "eternal-ice" })
          .combatEffects.damageReductionByType,
      ).toEqual({ fire: 10 });
    });

    test("Madeira Tollon no escudo leve: resistência a magia +2", () => {
      expect(
        load({ shieldId: "light-shield", shieldMaterialId: "tollon-wood" })
          .combatEffects.magicResistance,
      ).toBe(2);
    });

    test("Matéria Vermelha: falha de ataque e -2 em perícias de Carisma, exceto Intimidação", () => {
      const result = load({
        armorId: "full-plate",
        armorMaterialId: "red-matter",
      });

      expect(result.combatEffects.attackFailureChance).toBe(25);
      expect(result.skillPenalties.diplomacy).toBe(-2);
      expect(result.skillPenalties.intimidation).toBeUndefined();
    });

    test("Mitral: reduz penalidade, limita Destreza na pesada e reduz espaços", () => {
      const light = load({
        armorId: "studded-leather",
        armorMaterialId: "mithral",
      });
      const heavy = load({
        armorId: "full-plate",
        armorMaterialId: "mithral",
      });

      expect(light.armorPenalty).toBe(0);
      expect(heavy.armorPenalty).toBe(-3);
      expect(heavy.maxDexterityInHeavyArmor).toBe(2);
      expect(light.maxDexterityInHeavyArmor).toBeNull();
      expect(heavy.carriedSpaces).toBe(4);
    });

    test("Material incompatível gera erro", () => {
      const result = load({
        armorId: "leather-armor",
        armorMaterialId: "tollon-wood",
      });

      expect(result.errors.join(" ")).toContain("Madeira Tollon");
    });
  });

  describe("limites de carga", () => {
    const base = { attributes: { strength: 0, intelligence: 3 } };

    test("Cada mil moedas ocupam 1 espaço", () => {
      const result = calculateEquipmentLoad({
        ...base,
        equipment: { items: [], coins: 2500 },
      });

      expect(result.carriedSpaces).toBe(2);
    });

    test("Costas Largas e Inventário Organizado aumentam a capacidade", () => {
      const result = calculateEquipmentLoad({
        ...base,
        equipment: { items: [] },
        generalPowerIds: ["costas-largas", "inventario-organizado"],
      });

      expect(result.carryingCapacity).toBe(10 + 5 + 3);
    });

    test("Inventário Organizado reduz itens de meio espaço para um quarto", () => {
      const items = [{ type: "item", id: "acid", quantity: 4 }];

      expect(
        calculateEquipmentLoad({ ...base, equipment: { items } }).carriedSpaces,
      ).toBe(2);
      expect(
        calculateEquipmentLoad({
          ...base,
          equipment: { items },
          generalPowerIds: ["inventario-organizado"],
        }).carriedSpaces,
      ).toBe(1);
    });

    test("Arma de mitral ocupa 1 espaço a menos (mínimo 1)", () => {
      const items = [
        {
          type: "weapon",
          id: "greatsword",
          quantity: 1,
          materialId: "mithral",
        },
        { type: "weapon", id: "longsword", quantity: 1, materialId: "mithral" },
      ];
      const result = calculateEquipmentLoad({ ...base, equipment: { items } });

      expect(result.carriedSpaces).toBe(1 + 1);
    });
  });

  describe(".describeEquipmentUse()", () => {
    const load = calculateEquipmentLoad({
      attributes: {},
      equipment: { shieldId: "heavy-shield", items: [] },
    });

    test("Descreve o ataque com escudo conforme a proficiência", () => {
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

    test("Funda sem pedras tem o dano reduzido em um passo", () => {
      const sling = { type: "weapon", id: "sling", quantity: 1 };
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
