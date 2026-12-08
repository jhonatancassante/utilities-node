import {
  calculateEquipmentLoad,
  calculateSuperiorItemCrafting,
  calculateSuperiorItemPrice,
  getSuperiorItemPriceIncrease,
  validateItemImprovements,
} from "@/features/character-sheet/lib/rules/equipment.js";

describe("features/character-sheet/lib/rules/equipment.js", () => {
  describe(".calculateEquipmentLoad()", () => {
    test("Soma Defesa, penalidades e espaços da armadura e do escudo", () => {
      const result = calculateEquipmentLoad({
        attributes: { strength: 2 },
        equipment: {
          armorId: "chainmail",
          shieldId: "heavy-shield",
          items: [],
        },
      });
      expect(result).toMatchObject({
        armorDefense: 6,
        shieldDefense: 2,
        armorPenalty: -4,
        wearingArmor: true,
        wearingHeavyArmor: true,
        carriedSpaces: 7,
        carryingCapacity: 14,
        maximumCapacity: 28,
        overloaded: false,
      });
      expect(result.errors).toEqual([]);
    });

    test("Conta uma única vez a armadura equipada que também está na lista", () => {
      const result = calculateEquipmentLoad({
        attributes: { strength: 2 },
        equipment: {
          armorId: "chainmail",
          shieldId: "heavy-shield",
          items: [
            { type: "armor", id: "chainmail", quantity: 1 },
            { type: "armor", id: "heavy-shield", quantity: 1 },
          ],
        },
      });
      expect(result.carriedSpaces).toBe(7);
      expect(result.errors).toEqual([]);
    });

    test("Aplica sobrecarga, penalidade adicional e limite máximo de carga", () => {
      const items = Array.from({ length: 8 }, () => ({
        type: "weapon",
        id: "greatsword",
        quantity: 1,
      }));
      const result = calculateEquipmentLoad({
        attributes: { strength: 0 },
        equipment: { items },
      });
      expect(result).toMatchObject({
        carriedSpaces: 16,
        armorPenalty: -5,
        overloaded: true,
        cannotCarry: false,
      });
      expect(result.errors).toEqual([]);
      const excessive = calculateEquipmentLoad({
        attributes: { strength: 0 },
        equipment: { items: [...items, ...items] },
      });
      expect(excessive.cannotCarry).toBe(true);
      expect(excessive.errors).toContain(
        "A carga de 32 espaços ultrapassa o máximo de 20 espaços que o personagem pode carregar.",
      );
    });

    test("Calcula a capacidade com Força negativa", () => {
      expect(
        calculateEquipmentLoad({ attributes: { strength: -2 } })
          .carryingCapacity,
      ).toBe(8);
    });

    test("Rejeita itens e quantidades inválidos", () => {
      const result = calculateEquipmentLoad({
        attributes: { strength: 0 },
        equipment: {
          items: [{ type: "weapon", id: "missing-item", quantity: 1 }],
        },
      });
      expect(result.errors).toContain(
        "O inventário contém um item ou quantidade inválida.",
      );
    });

    test("Contabiliza itens personalizados quando seus espaços são informados", () => {
      const result = calculateEquipmentLoad({
        attributes: { strength: 0 },
        equipment: {
          items: [
            {
              type: "custom",
              id: "custom-1",
              name: "Ferramenta agrícola",
              spaces: 2,
              quantity: 3,
            },
          ],
        },
      });
      expect(result.carriedSpaces).toBe(6);
      expect(result.errors).toEqual([]);
    });

    test("Mantém itens personalizados sem peso na lista sem inventar carga", () => {
      const result = calculateEquipmentLoad({
        attributes: { strength: 0 },
        equipment: {
          items: [
            {
              type: "custom",
              id: "custom-2",
              name: "Uniforme militar",
              spaces: null,
              quantity: 1,
            },
          ],
        },
      });
      expect(result.carriedSpaces).toBe(0);
      expect(result.errors).toEqual([]);
    });

    test("Rejeita itens personalizados sem nome", () => {
      const result = calculateEquipmentLoad({
        attributes: { strength: 0 },
        equipment: {
          items: [
            {
              type: "custom",
              id: "custom-3",
              name: " ",
              spaces: null,
              quantity: 1,
            },
          ],
        },
      });
      expect(result.errors).toContain(
        "Itens personalizados precisam ter um nome.",
      );
    });

    test("Mantém mochila e traje de viajante sem inventar carga", () => {
      const result = calculateEquipmentLoad({
        attributes: { strength: 0 },
        equipment: {
          items: [
            { type: "item", id: "backpack", quantity: 1 },
            { type: "item", id: "traveler-clothes", quantity: 1 },
          ],
        },
      });

      expect(result.carriedSpaces).toBe(0);
      expect(result.errors).toEqual([]);
    });
  });

  describe(".getSuperiorItemPriceIncrease()", () => {
    test("Aumenta o preço conforme o número de melhorias", () => {
      expect(getSuperiorItemPriceIncrease(1)).toBe(300);
      expect(getSuperiorItemPriceIncrease(4)).toBe(18000);
    });
  });

  describe(".calculateSuperiorItemPrice()", () => {
    test("Rejeita preço-base não finito", () => {
      expect(() =>
        calculateSuperiorItemPrice({
          basePrice: Number.NaN,
          improvementCount: 1,
        }),
      ).toThrow("O preço-base do item deve ser um número não negativo.");
    });
  });

  describe(".calculateSuperiorItemCrafting()", () => {
    test("Calcula preço, custo de fabricação e CD de item superior", () => {
      expect(
        calculateSuperiorItemCrafting({
          basePrice: 500,
          improvementCount: 2,
          baseDifficultyClass: 15,
        }),
      ).toEqual({ price: 3500, craftingCost: 1166, difficultyClass: 25 });
    });

    test("Soma a CD-base de itens complexos", () => {
      expect(
        calculateSuperiorItemCrafting({
          basePrice: 500,
          improvementCount: 2,
          baseDifficultyClass: 20,
        }).difficultyClass,
      ).toBe(30);
    });

    test("Rejeita CD-base diferente de 15 ou 20", () => {
      expect(() =>
        calculateSuperiorItemCrafting({
          basePrice: 500,
          improvementCount: 2,
          baseDifficultyClass: 25,
        }),
      ).toThrow("A CD-base de fabricação deve ser 15 ou 20.");
    });

    test("Rejeita fabricação sem CD-base", () => {
      expect(() =>
        calculateSuperiorItemCrafting({ basePrice: 500, improvementCount: 2 }),
      ).toThrow("A CD-base de fabricação deve ser 15 ou 20.");
    });

    test("Inclui o custo do material especial no preço e na fabricação", () => {
      expect(
        calculateSuperiorItemCrafting({
          basePrice: 15,
          improvementCount: 1,
          itemCategory: "weapon",
          materialId: "mithral",
          baseDifficultyClass: 20,
        }),
      ).toEqual({ price: 1815, craftingCost: 605, difficultyClass: 25 });
    });
  });

  describe(".validateItemImprovements()", () => {
    test("Calcula preço, custo de fabricação e CD de item superior", () => {
      expect(
        calculateSuperiorItemCrafting({
          basePrice: 500,
          improvementCount: 2,
          baseDifficultyClass: 15,
        }),
      ).toEqual({ price: 3500, craftingCost: 1166, difficultyClass: 25 });
    });

    test("Exige Certeira para Pungente e impede Maciça com Precisa", () => {
      expect(
        validateItemImprovements({
          itemCategory: "weapon",
          improvementIds: ["pungent"],
        }).valid,
      ).toBe(false);

      expect(
        validateItemImprovements({
          itemCategory: "weapon",
          improvementIds: ["massive", "precise"],
        }).valid,
      ).toBe(false);
    });

    test("Exige armadura pesada para Delicada e Selada", () => {
      expect(
        validateItemImprovements({
          itemCategory: "armor",
          armorCategory: "light",
          improvementIds: ["delicate"],
        }).valid,
      ).toBe(false);

      expect(
        validateItemImprovements({
          itemCategory: "armor",
          armorCategory: "heavy",
          improvementIds: ["delicate"],
        }).valid,
      ).toBe(true);
    });

    test("Restringe Mira Telescópica a armas de disparo, exceto fundas e armas arremessadas", () => {
      expect(
        validateItemImprovements({
          itemCategory: "weapon",
          itemId: "longbow",
          improvementIds: ["telescopic-sight"],
        }).valid,
      ).toBe(true);

      expect(
        validateItemImprovements({
          itemCategory: "weapon",
          itemId: "javelin",
          improvementIds: ["telescopic-sight"],
        }).valid,
      ).toBe(false);
    });

    test("Exige a melhoria Material Especial quando um material é escolhido", () => {
      expect(
        validateItemImprovements({
          itemCategory: "weapon",
          itemId: "longsword",
          improvementIds: [],
          materialId: "adamant",
        }).valid,
      ).toBe(false);
    });

    test("Restringe Madeira Tollon a armas e escudos compatíveis", () => {
      expect(
        validateItemImprovements({
          itemCategory: "weapon",
          itemId: "longsword",
          improvementIds: ["special-material"],
          materialId: "tollon-wood",
        }).valid,
      ).toBe(false);
    });
  });

  describe("Armadura acolchoada", () => {
    test("Concede +2 em Fortitude enquanto vestida", () => {
      const result = calculateEquipmentLoad({
        attributes: { strength: 0 },
        equipment: { armorId: "padded-armor", items: [] },
      });

      expect(result.armorSavingThrowBonuses).toEqual({
        fortitude: 2,
        reflexes: 0,
        will: 0,
      });
    });

    test("Sem armadura, não há bônus de resistência", () => {
      const result = calculateEquipmentLoad({
        attributes: { strength: 0 },
        equipment: { items: [] },
      });

      expect(result.armorSavingThrowBonuses).toEqual({
        fortitude: 0,
        reflexes: 0,
        will: 0,
      });
    });
  });
});
