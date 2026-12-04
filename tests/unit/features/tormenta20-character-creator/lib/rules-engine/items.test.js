import { ammunition } from "@/features/tormenta20-character-creator/lib/rules-engine/data/ammunition.js";
import { equipmentItems } from "@/features/tormenta20-character-creator/lib/rules-engine/data/items.js";

describe("catálogo de itens e munições de Tormenta20", () => {
  test("organiza os itens gerais por categoria", () => {
    expect(equipmentItems.some((item) => item.category === "adventure")).toBe(
      true,
    );
    expect(equipmentItems.some((item) => item.category === "esoteric")).toBe(
      true,
    );
    expect(equipmentItems.some((item) => item.category === "poison")).toBe(
      true,
    );
  });

  test("registra os quatro tipos de munição e seus preços", () => {
    expect(ammunition).toHaveLength(4);
    expect(ammunition.find(({ id }) => id === "bullets").price).toBe(20);
  });

  test("mantém preços e espaços válidos em todos os itens e munições", () => {
    for (const item of [...equipmentItems, ...ammunition]) {
      expect(Number.isFinite(item.price)).toBe(true);
      expect(item.price).toBeGreaterThanOrEqual(0);
      expect(item.spaces === null || item.spaces > 0).toBe(true);
      expect(item.id).toBeTruthy();
      expect(item.name).toBeTruthy();
    }

    expect(new Set(equipmentItems.map(({ id }) => id)).size).toBe(
      equipmentItems.length,
    );
  });
});
