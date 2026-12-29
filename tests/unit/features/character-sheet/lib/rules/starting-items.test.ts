import { originStartingEquipment } from "@/features/character-sheet/lib/rules/data/origin-equipment.ts";
import { weapons } from "@/features/character-sheet/lib/rules/data/weapons.ts";
import {
  createInventoryEntry,
  getOriginStartingItems,
} from "@/features/character-sheet/lib/rules/starting-items.ts";

describe("features/character-sheet/lib/rules/starting-items.ts", () => {
  describe(".createInventoryEntry()", () => {
    test("Com arma, usando a primeira opção por padrão", () => {
      const entry = createInventoryEntry({ label: "Uma arma simples" });

      expect(entry).toMatchObject({
        type: "weapon",
        quantity: 1,
        source: "starting-equipment",
      });
    });

    test("Com arma escolhida", () => {
      expect(
        createInventoryEntry({
          label: "Uma arma simples",
          weaponId: "spear",
        }),
      ).toMatchObject({ type: "weapon", id: "spear" });
    });

    test("Com ficha salva que já tem uma arma mágica, mantém a arma", () => {
      const { id } = weapons.find(({ name }) => name === "Espada Baronial")!;

      expect(
        createInventoryEntry({ label: "Uma arma marcial", weaponId: id }),
      ).toMatchObject({ type: "weapon", id });
    });

    test("Com item do catálogo", () => {
      expect(createInventoryEntry({ label: "Rações de viagem" })).toMatchObject(
        { type: "item", id: "travel-ration", displayName: "Rações de viagem" },
      );
    });

    test("Com as 20 flechas como uma única munição", () => {
      expect(
        createInventoryEntry({ label: "Flechas", quantity: 20 }),
      ).toMatchObject({
        type: "ammunition",
        id: "arrows",
        quantity: 1,
        displayName: "Flechas (20)",
      });
    });

    test("Com item fora do catálogo", () => {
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
    test("Com origem desconhecida", () => {
      expect(getOriginStartingItems("unknown", {})).toEqual([]);
    });

    test("Com itens fixos, valor e espaços da origem", () => {
      expect(getOriginStartingItems("aristocrat", {})[0]).toMatchObject({
        name: "Joia de família",
        value: 300,
        spaces: null,
      });
      expect(
        getOriginStartingItems("receptador-das-nuvens", {})[0],
      ).toMatchObject({ value: 300, spaces: 2 });
    });

    test("Com dinheiro inicial como item personalizado", () => {
      expect(getOriginStartingItems("sailor", {})[0]).toMatchObject({
        type: "custom",
        id: "origin-sailor-0",
        name: "Dinheiro do último salário — 2d6 T$",
        description: "Dinheiro inicial concedido pela origem.",
      });
    });

    test("Com e sem escolha entre alternativas", () => {
      const [first] = getOriginStartingItems("criminal", {});
      const [chosen] = getOriginStartingItems("criminal", {
        0: { selection: "Gazua" },
      });
      expect(first!.id).toBe("disguise-kit");
      expect(chosen).toMatchObject({ type: "item" });
      expect(chosen!.id).not.toBe(first!.id);
    });

    test("Toda origem monta os itens iniciais antes de qualquer escolha", () => {
      for (const originId of Object.keys(originStartingEquipment)) {
        expect(() => getOriginStartingItems(originId, {})).not.toThrow();
      }

      expect(getOriginStartingItems("cocheiro", {})[0]!.id).toBe("horse");
    });

    test("Cão de Briga começa com as manoplas ou com uma arma marcial", () => {
      const [gauntlet] = getOriginStartingItems("cao-de-briga", {});
      const [weapon] = getOriginStartingItems("cao-de-briga", {
        0: { selection: "Uma arma marcial", weaponId: "longsword" },
      });

      expect(gauntlet).toMatchObject({ type: "item", id: "gauntlet" });
      expect(weapon).toMatchObject({ type: "weapon", id: "longsword" });
    });

    test("Com item que depende de uma perícia escolhida", () => {
      expect(getOriginStartingItems("scholar", {})).toEqual([]);

      const [item] = getOriginStartingItems("scholar", {
        0: { skillId: "mysticism" },
      });

      expect(item!.selectedSkill).toBe("mysticism");
      expect(item!.description).toContain("Benefício aplicado a Misticismo.");
    });

    test("Com item livre dentro e acima do valor máximo", () => {
      expect(
        getOriginStartingItems("artisan", { 1: { item: "Cesto", value: 80 } }),
      ).toHaveLength(1);
      expect(
        getOriginStartingItems("artisan", { 1: { item: "Cesto", value: 20 } }),
      ).toHaveLength(2);
    });

    test("Com item livre e lista de itens exatamente no valor máximo", () => {
      expect(
        getOriginStartingItems("artisan", { 1: { item: "Cesto", value: 50 } }),
      ).toHaveLength(2);
      expect(
        getOriginStartingItems("amnesiac", {
          0: {
            items: [
              { item: "Medalhão", value: 300 },
              { item: "Mapa", value: 200 },
            ],
          },
        }),
      ).toHaveLength(2);
    });

    test("Com lista de itens dentro e acima do valor total", () => {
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
