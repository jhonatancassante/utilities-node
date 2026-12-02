import {
  getAvailableSpells,
  spells,
} from "@/features/tormenta20-character-creator/lib/rules-engine/data/spells.js";

describe("catálogo de magias de Tormenta20", () => {
  test("mantém magias arcanas e divinas separadas", () => {
    expect(spells.some((spell) => spell.type === "arcane")).toBe(true);
    expect(spells.some((spell) => spell.type === "divine")).toBe(true);
  });

  test("filtra magias por tipo, círculo e escola", () => {
    const arcaneAbjurations = getAvailableSpells({
      type: "arcane",
      maximumCircle: 1,
      schools: ["abjuration"],
    });

    expect(arcaneAbjurations.map(({ name }) => name)).toEqual([
      "Alarme",
      "Armadura Arcana",
      "Resistência a Energia",
      "Tranca Arcana",
    ]);
  });

  test("não disponibiliza magias acima do círculo permitido", () => {
    const spells = getAvailableSpells({
      type: "divine",
      maximumCircle: 2,
    });

    expect(spells.every((spell) => spell.circle <= 2)).toBe(true);
  });

  test("rejeita tipo ou círculo inválido", () => {
    expect(() =>
      getAvailableSpells({ type: "unknown", maximumCircle: 1 }),
    ).toThrow();

    expect(() =>
      getAvailableSpells({ type: "arcane", maximumCircle: 6 }),
    ).toThrow();
  });
});
