import {
  createInventoryEntry,
  getOriginStartingItems,
  startingCommonItems,
} from "@/features/character-sheet/lib/rules/starting-items.js";

describe("features/character-sheet/lib/rules/starting-items.js", () => {
  describe("startingCommonItems", () => {
    test("Lista os itens comuns a todo personagem", () => {
      expect(startingCommonItems).toEqual([
        "backpack",
        "bedroll",
        "traveler-clothes",
      ]);
    });
  });

  describe(".createInventoryEntry()", () => {
    test("Cria entrada de arma, usando a primeira opção por padrão", () => {
      const entry = createInventoryEntry({ label: "Uma arma simples" });

      expect(entry).toMatchObject({
        type: "weapon",
        quantity: 1,
        source: "starting-equipment",
      });
    });

    test("Respeita a arma escolhida", () => {
      expect(
        createInventoryEntry({
          label: "Uma arma simples",
          weaponId: "spear",
        }),
      ).toMatchObject({ type: "weapon", id: "spear" });
    });

    test("Cria entrada de item do catálogo", () => {
      expect(createInventoryEntry({ label: "Rações de viagem" })).toMatchObject(
        { type: "item", id: "travel-ration", displayName: "Rações de viagem" },
      );
    });

    test("Trata as 20 flechas como uma única munição", () => {
      expect(
        createInventoryEntry({ label: "Flechas", quantity: 20 }),
      ).toMatchObject({
        type: "ammunition",
        id: "arrows",
        quantity: 1,
        displayName: "Flechas (20)",
      });
    });

    test("Cria item personalizado quando não está no catálogo", () => {
      expect(
        createInventoryEntry({
          label: "Joia de família",
          originId: "aristocrat",
          entryIndex: 0,
          metadata: { value: 300 },
        }),
      ).toEqual({
        type: "custom",
        id: "origin-aristocrat-0-1",
        name: "Joia de família",
        spaces: null,
        quantity: 1,
        source: "starting-equipment",
        value: 300,
      });
    });
  });

  describe(".getOriginStartingItems()", () => {
    test("Devolve lista vazia para origem desconhecida", () => {
      expect(getOriginStartingItems("unknown", {})).toEqual([]);
    });

    test("Cria os itens fixos da origem", () => {
      const items = getOriginStartingItems("aristocrat", {});

      expect(items).toHaveLength(2);
      expect(items[0]).toMatchObject({ name: "Joia de família", value: 300 });
    });

    test("Cria o dinheiro inicial como item personalizado", () => {
      expect(getOriginStartingItems("sailor", {})[0]).toMatchObject({
        type: "custom",
        id: "origin-sailor-0",
        name: "Dinheiro do último salário — 2d6 T$",
        description: "Dinheiro inicial concedido pela origem.",
      });
    });

    test("Usa a primeira opção de escolha quando nada foi selecionado", () => {
      expect(getOriginStartingItems("criminal", {})[0].id).toBe("disguise-kit");
      expect(
        getOriginStartingItems("criminal", {
          0: { selection: "Gazua" },
        })[0],
      ).toMatchObject({ type: "item" });
    });

    test("Exige perícia escolhida quando o item depende dela", () => {
      expect(getOriginStartingItems("scholar", {})).toEqual([]);

      const [item] = getOriginStartingItems("scholar", {
        0: { skillId: "mysticism" },
      });

      expect(item.selectedSkill).toBe("mysticism");
      expect(item.description).toContain("Benefício aplicado a Misticismo.");
    });

    test("Valida o item livre com valor máximo", () => {
      expect(
        getOriginStartingItems("artisan", { 1: { item: "Cesto", value: 80 } }),
      ).toHaveLength(1);
      expect(
        getOriginStartingItems("artisan", { 1: { item: "Cesto", value: 20 } }),
      ).toHaveLength(2);
    });

    test("Valida a lista de itens com valor total máximo", () => {
      expect(
        getOriginStartingItems("amnesiac", {
          0: {
            items: [
              { item: "Medalhão", value: 300 },
              { item: "Mapa", value: 300 },
            ],
          },
        }),
      ).toEqual([]);

      expect(
        getOriginStartingItems("amnesiac", {
          0: {
            items: [
              { item: "Medalhão", value: 300 },
              { item: "Mapa", value: 100 },
            ],
          },
        }),
      ).toHaveLength(2);
    });
  });
});
