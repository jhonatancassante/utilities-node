import {
  calculateSuperiorItemCrafting,
  calculateSuperiorItemPrice,
  getSuperiorItemPriceIncrease,
  validateItemImprovements,
} from "@/features/tormenta20-character-creator/lib/rules-engine/equipment.js";

describe("melhorias e materiais especiais de Tormenta20", () => {
  test("calcula os aumentos de preço para uma a quatro melhorias", () => {
    expect([1, 2, 3, 4].map(getSuperiorItemPriceIncrease)).toEqual([
      300, 3000, 9000, 18000,
    ]);
  });

  test("calcula preço, custo de fabricação e CD de item superior", () => {
    expect(
      calculateSuperiorItemCrafting({ basePrice: 500, improvementCount: 2 }),
    ).toEqual({ price: 3500, craftingCost: 1166, difficultyClass: 25 });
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
