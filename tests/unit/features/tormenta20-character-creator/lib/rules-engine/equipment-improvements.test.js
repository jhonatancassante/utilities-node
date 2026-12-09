import {
  calculateSuperiorItemCrafting,
  calculateSuperiorItemPrice,
  getSuperiorItemPriceIncrease,
  validateItemImprovements,
} from "@/features/tormenta20-character-creator/lib/rules-engine/equipment.js";
import { itemImprovements } from "@/features/tormenta20-character-creator/lib/rules-engine/data/item-improvements.js";

describe("melhorias e materiais especiais de Tormenta20", () => {
  test("calcula os aumentos de preço para uma a quatro melhorias", () => {
    expect([1, 2, 3, 4].map(getSuperiorItemPriceIncrease)).toEqual([
      300, 3000, 9000, 18000,
    ]);
  });

  test("calcula preço, custo de fabricação e CD de item superior", () => {
    expect(
      calculateSuperiorItemCrafting({
        basePrice: 500,
        improvementCount: 2,
        baseDifficultyClass: 15,
      }),
    ).toEqual({ price: 3500, craftingCost: 1166, difficultyClass: 25 });
  });

  test("considera a CD-base de itens complexos na fabricação", () => {
    expect(
      calculateSuperiorItemCrafting({
        basePrice: 500,
        improvementCount: 2,
        baseDifficultyClass: 20,
      }).difficultyClass,
    ).toBe(30);
    expect(() =>
      calculateSuperiorItemCrafting({
        basePrice: 500,
        improvementCount: 2,
        baseDifficultyClass: 25,
      }),
    ).toThrow("A CD-base de fabricação deve ser 15 ou 20.");
    expect(() =>
      calculateSuperiorItemCrafting({
        basePrice: 500,
        improvementCount: 2,
      }),
    ).toThrow("A CD-base de fabricação deve ser 15 ou 20.");
  });

  test("rejeita preço-base não finito", () => {
    expect(() =>
      calculateSuperiorItemPrice({
        basePrice: Number.NaN,
        improvementCount: 1,
      }),
    ).toThrow("O preço-base do item deve ser um número não negativo.");
  });

  test("inclui o custo do material especial no preço e fabricação", () => {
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

  test("soma o preço adicional do material especial ao preço das melhorias", () => {
    expect(
      calculateSuperiorItemPrice({
        basePrice: 15,
        improvementCount: 1,
        itemCategory: "weapon",
        materialId: "mithral",
      }),
    ).toBe(1815);
  });

  test("exige Certeira para Pungente e impede Maciça com Precisa", () => {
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

  test("exige armadura pesada para Delicada e Selada", () => {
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

  test("usa +5 na Defesa para Polida, conforme a descrição detalhada do livro", () => {
    expect(
      itemImprovements.find(({ id }) => id === "polished").effect
        .firstRoundDefense,
    ).toBe(5);
  });

  test("restringe Mira Telescópica a armas de disparo, exceto fundas e armas arremessadas", () => {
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

  test("exige a melhoria Material Especial quando um material é escolhido", () => {
    expect(
      validateItemImprovements({
        itemCategory: "weapon",
        itemId: "longsword",
        improvementIds: [],
        materialId: "adamant",
      }).valid,
    ).toBe(false);
  });

  test("restringe Madeira Tollon a armas e escudos compatíveis", () => {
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
