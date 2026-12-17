import { godsOfArtonSpells } from "features/character-sheet/lib/rules/data/books/deuses-de-arton/spells.js";
import {
  getAvailableSpells,
  getSpellId,
} from "features/character-sheet/lib/rules/data/spells/index.js";

describe("magias de Deuses de Arton", () => {
  test("tem 29 magias, 3 delas universais (32 entradas)", () => {
    const names = new Set(godsOfArtonSpells.map((spell) => spell.name));
    expect(names.size).toBe(29);
    expect(godsOfArtonSpells).toHaveLength(32);
  });

  test("cada entrada tem círculo, escola, página, descrição e aprimoramentos válidos", () => {
    for (const spell of godsOfArtonSpells) {
      expect([1, 2]).toContain(spell.circle);
      expect(["arcane", "divine"]).toContain(spell.type);
      expect(spell.sourcePage).toBeGreaterThanOrEqual(60);
      expect(spell.sourcePage).toBeLessThanOrEqual(65);
      expect(spell.description.length).toBeGreaterThan(20);
      expect(spell.id).toBe(getSpellId(spell.name));
      for (const enhancement of spell.enhancements) {
        expect(enhancement.cost).toMatch(/^\+\d+ PM/);
        expect(enhancement.description.length).toBeGreaterThan(5);
      }
    }
  });

  test("magias universais aparecem nas duas listas e as divinas só na divina", () => {
    const names = (type) =>
      getAvailableSpells({ type, maximumCircle: 2 }).map((s) => s.name);
    expect(names("arcane")).toContain("Flecha de Luz");
    expect(names("divine")).toContain("Flecha de Luz");
    expect(names("divine")).toContain("Voz da Razão");
    expect(names("arcane")).not.toContain("Voz da Razão");
  });
});
