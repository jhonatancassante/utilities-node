import {
  craftableItems,
  getCraftMaterials,
  getCraftQuantity,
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
          materialIds: ["adamant"],
        }),
      ).toEqual({
        price: 3315,
        craftingCost: 1105,
        difficultyClass: 25,
        time: "1 mês",
      });
    });
  });

  describe("Gênio Inovador", () => {
    const abilities = ["craft-superior-item-4", "innovative-genius"];

    test("Cinco melhorias pelo preço e pela CD de quatro", () => {
      const superior = getSuperiorCrafting({ category: "weapon" }, abilities);
      const sword = itemByKey("weapon:longsword");

      expect(superior).toMatchObject({ maximum: 5, genius: true });
      expect(
        planCrafting(sword, { ...superior, improvements: 5 }),
      ).toMatchObject({ price: 18015, difficultyClass: 40 });
      // Uma só ainda é paga: o item precisa já ser superior.
      expect(planCrafting(sword, { ...superior, improvements: 1 }).price).toBe(
        315,
      );
      // Dois materiais são duas melhorias, e se paga o preço dos dois.
      expect(
        planCrafting(sword, {
          ...superior,
          improvements: 2,
          materialIds: ["adamant", "mithral"],
        }).price,
      ).toBe(15 + 300 + 3000 + 1500);
    });

    test("Não ensina a fazer itens superiores", () => {
      expect(
        getSuperiorCrafting({ category: "weapon" }, ["innovative-genius"]),
      ).toMatchObject({ maximum: 0, genius: false });
    });
  });

  describe(".getCraftQuantity()", () => {
    const quantity = (
      category: string,
      consumable: boolean,
      ...abilities: string[]
    ) => {
      const { maximum, withoutPenalty, paysOnce } = getCraftQuantity(
        { category, consumable },
        abilities,
      );

      return [maximum, withoutPenalty, paysOnce];
    };

    test("Uma unidade, duas com –5 e até cinco pratos", () => {
      expect(quantity("weapon", false)).toEqual([1, 1, false]);
      expect(quantity("ammunition", true)).toEqual([2, 1, false]);
      expect(quantity("food", true)).toEqual([5, 1, false]);
    });

    test("As habilidades que tiram a penalidade", () => {
      expect(quantity("food", true, "slop")).toEqual([5, 2, false]);
      expect(quantity("food", true, "hearty-meal")).toEqual([5, 5, true]);
      expect(quantity("poison", true, "rapid-synthesis")).toEqual([
        4,
        2,
        false,
      ]);
      expect(quantity("ammunition", true, "rapid-synthesis")).toEqual([
        2,
        1,
        false,
      ]);
    });

    test("A matéria-prima é de todas, e um prato leva 1 hora", () => {
      const poison = craftableItems.find(({ name }) => name === "Beladona")!;
      const food = craftableItems.find(({ category }) => category === "food")!;

      expect(planCrafting(poison, { paidUnits: 2 }).craftingCost).toBe(
        Math.floor((poison.price * 2) / 3),
      );
      expect(planCrafting(food, {}).time).toBe("1 hora");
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
      ).toMatchObject({ maximum: 1, cheaper: false, faster: true });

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
