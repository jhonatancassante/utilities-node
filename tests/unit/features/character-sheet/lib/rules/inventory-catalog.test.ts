import {
  findCatalogItem,
  getInventoryItemName,
  getWeaponOptions,
  inventoryOptions,
  toItemOption,
} from "@/features/character-sheet/lib/rules/inventory-catalog.ts";
import type { EquipmentEntry } from "@/features/character-sheet/lib/rules/creation-draft.ts";

describe("features/character-sheet/lib/rules/inventory-catalog.ts", () => {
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

  describe(".toItemOption()", () => {
    const describeByName = (name: string) => {
      const option = toItemOption(
        inventoryOptions.find((item) => item.name === name)!,
      );

      return [option.name, option.description];
    };

    test("Com arma, mostra preço, espaços, dano e crítico", () => {
      expect(describeByName("Adaga")[1]).toBe(
        "T$ 2 · 1 espaço · Dano 1d4 · Crítico 19 · Alcance curto · perfuração",
      );
      // A clava não tem preço no livro, e a rede não causa dano.
      expect(describeByName("Clava")[1]).toMatch(/^Sem preço · /);
      expect(describeByName("Rede")[1]).toContain("Sem dano");
    });

    test("Com armadura, mostra a Defesa e a penalidade", () => {
      expect(describeByName("Armadura de couro")).toEqual([
        "Armadura de couro",
        "T$ 20 · 2 espaços · Defesa +2 · Penalidade de armadura 0",
      ]);
      expect(describeByName("Brunea")).toEqual([
        "Brunea (armadura pesada)",
        "T$ 50 · 5 espaços · Defesa +5 · Penalidade de armadura -2",
      ]);
    });

    test("Com qualquer item do catálogo, diz o preço e os espaços", () => {
      for (const item of inventoryOptions) {
        expect(toItemOption(item).description).toMatch(
          /^(T\$ [\d.,]+|Sem preço) · [\d,]+ espaços?/,
        );
      }
    });
  });

  describe(".getWeaponOptions()", () => {
    test("Com rótulo que não é de arma", () => {
      expect(getWeaponOptions("Gazua")).toEqual([]);
      expect(getWeaponOptions("Armadura leve")).toEqual([]);
      expect(getWeaponOptions("Armadilha")).toEqual([]);
    });

    test("Sem armas mágicas específicas, que não são equipamento inicial", () => {
      for (const label of [
        "Uma arma simples",
        "Uma arma marcial",
        "Uma arma simples ou marcial",
        "Uma arma marcial ou exótica",
        "Uma arma de até T$ 500 a sua escolha",
      ]) {
        expect(
          getWeaponOptions(label).filter(({ specific }) => specific),
        ).toEqual([]);
      }

      // Continuam na lista de compra.
      expect(inventoryOptions.map(({ name }) => name)).toContain(
        "Espada Baronial",
      );
    });

    test("Com a arma mágica que a ficha salva já tem", () => {
      const { id } = inventoryOptions.find(
        ({ name }) => name === "Espada Baronial",
      )!;

      expect(
        getWeaponOptions("Uma arma marcial", id)
          .filter(({ specific }) => specific)
          .map((weapon) => weapon.id),
      ).toEqual([id]);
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
      ["Manoplas", "gauntlet"],
    ])("Com o rótulo %s", (label, id) => {
      expect(findCatalogItem(label)?.item.id).toBe(id);
    });

    test("Com item desconhecido", () => {
      expect(findCatalogItem("Item inexistente")).toBeNull();
    });
  });

  describe(".getInventoryItemName()", () => {
    test("Com item sem espaços definidos", () => {
      expect(
        getInventoryItemName({
          type: "item",
          id: "backpack",
        } as EquipmentEntry),
      ).toBe("Mochila");
    });

    test("Com nome de exibição e com item personalizado", () => {
      expect(
        getInventoryItemName({
          type: "weapon",
          id: "dagger",
          displayName: "X",
        } as EquipmentEntry),
      ).toBe("X");
      expect(
        getInventoryItemName({
          type: "custom",
          id: "c",
          name: "Mapa",
        } as EquipmentEntry),
      ).toBe("Mapa");
    });

    test("Com id desconhecido", () => {
      expect(
        getInventoryItemName({ type: "item", id: "nada" } as EquipmentEntry),
      ).toBe("nada");
    });
  });
});
