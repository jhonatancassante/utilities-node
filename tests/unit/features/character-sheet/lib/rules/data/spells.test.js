import {
  getAvailableSpells,
  spells,
} from "@/features/character-sheet/lib/rules/data/spells/index.js";

const getSpellById = (id) => spells.find((spell) => spell.id === id);

describe("features/character-sheet/lib/rules/data/spells/index.js", () => {
  describe("spells", () => {
    test("Mantém magias arcanas e divinas separadas, com ids que podem existir nos dois tipos", () => {
      expect(spells.some(({ type }) => type === "arcane")).toBe(true);
      expect(spells.some(({ type }) => type === "divine")).toBe(true);
      expect(getSpellById("ligacao-sombria")).toMatchObject({
        type: "divine",
        circle: 4,
        school: "necromancy",
      });
    });

    test("Não existe magia armazenando uma área como se fosse seu alvo", () => {
      const invalidTargets = spells
        .filter(({ target }) => /^área\b/i.test(target || ""))
        .map(({ id }) => id);

      expect(invalidTargets).toEqual([]);
    });

    test("Mantém Área e Alvo separados em Runa de Proteção", () => {
      expect(getSpellById("runa-de-protecao")).toMatchObject({
        area: "esfera com 6 m de raio",
        target: "1 passagem ou objeto",
      });
    });
  });

  describe(".getAvailableSpells()", () => {
    test("Filtra por tipo, círculo máximo e escola", () => {
      const available = getAvailableSpells({
        type: "arcane",
        maximumCircle: 1,
        schools: ["abjuration"],
      });

      expect(available.length).toBeGreaterThan(0);
      expect(
        available.every(
          ({ type, circle, school }) =>
            type === "arcane" && circle <= 1 && school === "abjuration",
        ),
      ).toBe(true);
      expect(available.map(({ id }) => id)).toContain("alarme");
    });

    test("Não disponibiliza magias acima do círculo permitido", () => {
      const available = getAvailableSpells({
        type: "divine",
        maximumCircle: 2,
      });

      expect(available.length).toBeGreaterThan(0);
      expect(available.every(({ circle }) => circle <= 2)).toBe(true);
    });

    test("Rejeita tipo inválido", () => {
      expect(() =>
        getAvailableSpells({ type: "unknown", maximumCircle: 1 }),
      ).toThrow();
    });

    test("Rejeita círculo máximo inválido", () => {
      expect(() =>
        getAvailableSpells({ type: "arcane", maximumCircle: 6 }),
      ).toThrow();
    });
  });
});
