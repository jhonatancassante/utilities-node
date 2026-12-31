import {
  craftableItems,
  getCraftMaterials,
  getCraftToolBonus,
  getItemCraft,
  getMaximumImprovements,
  planCrafting,
} from "@/features/character-sheet/lib/crafting.ts";

const itemByKey = (key: string) =>
  craftableItems.find((item) => item.key === key)!;

describe("features/character-sheet/lib/crafting.ts", () => {
  describe(".getItemCraft()", () => {
    test("Cada item do catálogo tem o seu Ofício", () => {
      expect(craftableItems.filter((item) => !getItemCraft(item))).toEqual([]);
      expect(getItemCraft(itemByKey("weapon:dagger")).id).toBe("armorer");
      expect(getItemCraft({ category: "poison" }).id).toBe("alchemist");
    });
  });

  describe(".getCraftToolBonus()", () => {
    test("–5 sem instrumentos, menos para o goblin", () => {
      const bonus = (hasTools: boolean, ingenious: boolean) =>
        getCraftToolBonus({ hasTools, ingenious });

      expect([bonus(false, false), bonus(true, false)]).toEqual([-5, 0]);
      expect([bonus(false, true), bonus(true, true)]).toEqual([0, 2]);
    });
  });

  describe(".planCrafting()", () => {
    test("Couraça com duas melhorias, o exemplo do livro (p. 166)", () => {
      const item = craftableItems.find(({ name }) => name === "Couraça")!;

      expect(planCrafting(item, {})).toEqual({
        price: 500,
        craftingCost: 166,
        difficultyClass: 15,
        time: "1 semana",
      });
      expect(planCrafting(item, { improvements: 2 })).toEqual({
        price: 3500,
        craftingCost: 1166,
        difficultyClass: 25,
        time: "1 mês",
      });
    });

    test("CD 20 para itens complexos e um dia para consumíveis", () => {
      expect(
        planCrafting(itemByKey("weapon:longsword"), {}).difficultyClass,
      ).toBe(20);
      expect(planCrafting(itemByKey("weapon:dagger"), {}).difficultyClass).toBe(
        15,
      );
      const poison = craftableItems.find(({ name }) => name === "Beladona")!;
      expect(planCrafting(poison, {})).toMatchObject({
        difficultyClass: 20,
        time: "1 dia",
      });
    });
  });

  describe("craftableItems", () => {
    test("Sem itens mágicos, animais, serviços e veículos", () => {
      const names = craftableItems.map(({ name }) => name);

      expect(names).not.toContain("Cavalo");
      expect(names).not.toContain("Anel do Sustento");
      expect(names).not.toContain("Carroça");
      expect(names.length).toBeGreaterThan(300);
    });
  });

  describe(".getCraftMaterials()", () => {
    test("Só os que servem no item", () => {
      const ids = (key: string) =>
        getCraftMaterials(itemByKey(key)).map(({ id }) => id);

      expect(ids("weapon:longsword")).toContain("mithral");
      expect(ids("weapon:longsword")).not.toContain("tollon-wood");
    });
  });

  describe(".getMaximumImprovements()", () => {
    test("Com e sem a habilidade do inventor", () => {
      expect(getMaximumImprovements(["merchant"])).toBe(0);
      expect(
        getMaximumImprovements([
          "craft-superior-item-1",
          "craft-superior-item-3",
        ]),
      ).toBe(3);
    });
  });
});
