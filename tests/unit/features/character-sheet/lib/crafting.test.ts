import {
  craftableItems,
  getCraftMaterials,
  getCraftToolBonus,
  getCraftableItems,
  getSuperiorCrafting,
  planCrafting,
} from "@/features/character-sheet/lib/crafting.ts";

const itemByKey = (key: string) =>
  craftableItems.find((item) => item.key === key)!;

describe("features/character-sheet/lib/crafting.ts", () => {
  describe(".getCraftableItems()", () => {
    const skill = (name: string, score: number | null = 3) => ({
      id: name,
      name: `Ofício (${name})`,
      score,
    });
    const categoriesOf = (names: string[], abilities: string[] = []) => [
      ...new Set(
        getCraftableItems(
          names.map((name) => skill(name)),
          abilities,
        ).map(({ category, skill }) => `${category}: ${skill.id}`),
      ),
    ];

    test("Cada Ofício só fabrica as suas categorias", () => {
      expect(categoriesOf(["Armeiro"]).toSorted()).toEqual([
        "ammunition: Armeiro",
        "armor: Armeiro",
        "shield: Armeiro",
        "weapon: Armeiro",
      ]);
      expect(categoriesOf(["Armeiro", "Alquimista"])).toContain(
        "poison: Alquimista",
      );
    });

    test("Sem treinamento, ou com Ofício sem itens no livro, não há nada", () => {
      expect(getCraftableItems([], [])).toEqual([]);
      expect(getCraftableItems([skill("Armeiro", null)], [])).toEqual([]);
      expect(categoriesOf(["Fazendeiro"])).toEqual([]);
    });

    test("Todo item do catálogo tem um Ofício que o fabrica", () => {
      const names = [
        "Armeiro",
        "Artesão",
        "Alquimista",
        "Cozinheiro",
        "Alfaiate",
      ];

      expect(
        getCraftableItems(
          names.map((name) => skill(name)),
          [],
        ),
      ).toHaveLength(craftableItems.length);
    });

    test("O artesão do mosteiro também faz vestuário", () => {
      expect(categoriesOf(["Artesão"])).not.toContain("clothing: Artesão");
      expect(categoriesOf(["Artesão"], ["monastery-craft"])).toContain(
        "clothing: Artesão",
      );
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

  describe("Material especial", () => {
    test("Espada longa de adamante: uma melhoria mais o preço do material", () => {
      expect(
        planCrafting(itemByKey("weapon:longsword"), {
          improvements: 1,
          materialId: "adamant",
        }),
      ).toEqual({
        price: 3315,
        craftingCost: 1105,
        difficultyClass: 25,
        time: "1 mês",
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
      expect(ids("ammunition:arrows")).toEqual([]);
    });
  });

  describe(".getSuperiorCrafting()", () => {
    const maximum = (category: string, ...abilities: string[]) =>
      getSuperiorCrafting({ category }, abilities).maximum;

    test("Fabricar Item Superior vale para tudo; as outras, para a sua categoria", () => {
      expect(maximum("weapon", "merchant")).toBe(0);
      expect(
        maximum("tool", "craft-superior-item-1", "craft-superior-item-3"),
      ).toBe(3);
      expect(maximum("armor", "hobgoblin-metallurgy")).toBe(1);
      expect(maximum("tool", "hobgoblin-metallurgy")).toBe(0);
      expect(maximum("weapon", "armeiro-armado")).toBe(1);
      expect(maximum("clothing", "monastery-craft")).toBe(1);
      expect(
        maximum(
          "weapon",
          "forjador-virtude-do-forjador",
          "forjador-armamento-sagrado",
        ),
      ).toBe(2);
    });

    test("Quem aprende duas vezes gasta menos dinheiro ou tempo", () => {
      const weapon = { category: "weapon" };

      expect(getSuperiorCrafting(weapon, ["armeiro-armado"])).toMatchObject({
        cheaper: false,
      });
      expect(
        getSuperiorCrafting(weapon, [
          "forjador-virtude-do-forjador",
          "craft-superior-item-1",
        ]),
      ).toEqual({ maximum: 1, cheaper: false, faster: true });

      const item = itemByKey("weapon:longsword");
      const superior = getSuperiorCrafting(weapon, [
        "hobgoblin-metallurgy",
        "craft-superior-item-1",
      ]);

      // 15 da espada em ⅓ e 300 da melhoria em ¼.
      expect(
        planCrafting(item, { ...superior, improvements: 1 }).craftingCost,
      ).toBe(80);
    });
  });
});
