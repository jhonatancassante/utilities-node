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
});
