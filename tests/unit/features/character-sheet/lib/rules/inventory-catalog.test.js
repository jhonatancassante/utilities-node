import {
  findCatalogItem,
  getWeaponOptions,
  inventoryOptions,
} from "@/features/character-sheet/lib/rules/inventory-catalog.js";

describe("features/character-sheet/lib/rules/inventory-catalog.js", () => {
  describe("inventoryOptions", () => {
    test("Reúne armas, itens e munições em ordem alfabética", () => {
      const types = new Set(inventoryOptions.map(({ type }) => type));
      const names = inventoryOptions.map(({ name }) => name);

      expect(types).toEqual(new Set(["weapon", "item", "ammunition"]));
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
  });

  describe(".getWeaponOptions()", () => {
    test("Devolve lista vazia quando o rótulo não é de arma", () => {
      expect(getWeaponOptions("Gazua")).toEqual([]);
    });

    test("Filtra por proficiência", () => {
      const options = getWeaponOptions("Uma arma simples");

      expect(options.length).toBeGreaterThan(0);
      expect(options.every(({ proficiency }) => proficiency === "simple")).toBe(
        true,
      );
    });

    test("Filtra por grupo e proficiência", () => {
      const options = getWeaponOptions("Uma arma marcial corpo a corpo");

      expect(
        options.every(
          ({ proficiency, group }) =>
            proficiency === "martial" && group === "melee",
        ),
      ).toBe(true);
    });

    test("Aceita armas marciais ou exóticas", () => {
      const proficiencies = new Set(
        getWeaponOptions("Uma arma marcial ou exótica").map(
          ({ proficiency }) => proficiency,
        ),
      );

      expect(proficiencies).toEqual(new Set(["martial", "exotic"]));
    });
  });

  describe(".findCatalogItem()", () => {
    test("Encontra por nome, sem diferenciar maiúsculas", () => {
      expect(findCatalogItem("lança")).toMatchObject({
        type: "weapon",
        item: { id: "spear" },
      });
    });

    test("Resolve apelidos de itens de origem", () => {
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

    test("Devolve nulo para item desconhecido", () => {
      expect(findCatalogItem("Item inexistente")).toBeNull();
    });
  });
});
