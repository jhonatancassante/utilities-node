import {
  findCatalogItem,
  getInventoryItemName,
  getWeaponOptions,
  inventoryOptions,
} from "@/features/character-sheet/lib/rules/inventory-catalog.js";

describe("features/character-sheet/lib/rules/inventory-catalog.js", () => {
  describe("inventoryOptions", () => {
    test("Reúne armas, armaduras, itens e munições em ordem alfabética", () => {
      const types = new Set(inventoryOptions.map(({ type }) => type));
      const names = inventoryOptions.map(({ name }) => name);

      expect(types).toEqual(new Set(["weapon", "armor", "item", "ammunition"]));
      expect(names).toEqual(
        [...names].sort((a, b) => a.localeCompare(b, "pt-BR")),
      );
    });

    test("Só inclui itens com espaços definidos", () => {
      expect(
        inventoryOptions
          .filter(({ type }) => type === "item")
          .every(({ spaces }) => Number.isFinite(spaces)),
      ).toBe(true);
    });

    test("Inclui armaduras e escudos com a categoria correta", () => {
      const byId = Object.fromEntries(
        inventoryOptions
          .filter(({ type }) => type === "armor")
          .map((item) => [item.id, item.categoryLabel]),
      );

      expect(byId["leather-armor"]).toBe("Armadura");
      expect(byId["light-shield"]).toBe("Escudo");
    });
  });

  describe(".getWeaponOptions()", () => {
    test("Com rótulo que não é de arma", () => {
      expect(getWeaponOptions("Gazua")).toEqual([]);
      expect(getWeaponOptions("Armadura leve")).toEqual([]);
      expect(getWeaponOptions("Armadilha")).toEqual([]);
    });

    test("Com proficiência no rótulo", () => {
      const options = getWeaponOptions("Uma arma simples");

      expect(options.length).toBeGreaterThan(0);
      expect(options.every(({ proficiency }) => proficiency === "simple")).toBe(
        true,
      );
    });

    test("Com grupo e proficiência no rótulo", () => {
      const options = getWeaponOptions("Uma arma marcial corpo a corpo");

      expect(options.length).toBeGreaterThan(0);
      expect(
        options.every(
          ({ proficiency, group }) =>
            proficiency === "martial" && group === "melee",
        ),
      ).toBe(true);
    });

    test("Com armas marciais ou exóticas no rótulo", () => {
      const proficiencies = new Set(
        getWeaponOptions("Uma arma marcial ou exótica").map(
          ({ proficiency }) => proficiency,
        ),
      );

      expect(proficiencies).toEqual(new Set(["martial", "exotic"]));
    });

    test("Com armas simples ou marciais no rótulo", () => {
      const proficiencies = new Set(
        getWeaponOptions("Uma arma simples ou marcial").map(
          ({ proficiency }) => proficiency,
        ),
      );

      expect(proficiencies).toEqual(new Set(["simple", "martial"]));
    });
  });

  describe(".findCatalogItem()", () => {
    test("Com nome em minúsculas", () => {
      expect(findCatalogItem("lança")).toMatchObject({
        type: "weapon",
        item: { id: "spear" },
      });
    });

    test("Com apelidos de itens de origem", () => {
      expect(
        findCatalogItem("Ferramenta agrícola (estatísticas de uma lança)"),
      ).toMatchObject({ type: "weapon", item: { id: "spear" } });
      expect(findCatalogItem("Rações de viagem")).toMatchObject({
        type: "item",
        item: { id: "travel-ration" },
      });
      expect(findCatalogItem("Flechas")).toMatchObject({
        type: "ammunition",
        item: { id: "arrows" },
      });
    });

    test.each([
      ["Pá (mesmas estatísticas de uma lança)", "spear"],
      ["Cutelo (mesmas estatísticas de uma foice)", "sickle"],
      ["Instrumentos de Ofício (carpinteiro)", "craft-tools"],
      ["Ração de viagem", "travel-ration"],
    ])("Com o rótulo %s", (label, id) => {
      expect(findCatalogItem(label)?.item.id).toBe(id);
    });

    test("Com item desconhecido", () => {
      expect(findCatalogItem("Item inexistente")).toBeNull();
    });
  });

  describe(".getInventoryItemName()", () => {
    test("Com item sem espaços definidos", () => {
      expect(getInventoryItemName({ type: "item", id: "backpack" })).toBe(
        "Mochila",
      );
    });

    test("Com nome de exibição e com item personalizado", () => {
      expect(
        getInventoryItemName({
          type: "weapon",
          id: "dagger",
          displayName: "X",
        }),
      ).toBe("X");
      expect(
        getInventoryItemName({ type: "custom", id: "c", name: "Mapa" }),
      ).toBe("Mapa");
    });

    test("Com id desconhecido", () => {
      expect(getInventoryItemName({ type: "item", id: "nada" })).toBe("nada");
    });
  });
});
