import {
  getAvailableSpells,
  getSpellId,
  type SpellType,
} from "@/features/character-sheet/lib/rules/data/spells/index.ts";

describe("features/character-sheet/lib/rules/data/spells/index.ts", () => {
  describe(".getSpellId()", () => {
    test("Com acentos, maiúsculas e pontuação", () => {
      expect(getSpellId("Proteção Divina: Área!")).toBe("protecao-divina-area");
    });
  });

  describe(".getAvailableSpells()", () => {
    test("Com tipo, círculo máximo e escola", () => {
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

    test("Com magias acima do círculo máximo", () => {
      const circles = (maximumCircle: number) =>
        new Set(
          getAvailableSpells({ type: "divine", maximumCircle }).map(
            ({ circle }) => circle,
          ),
        );
      expect(circles(2)).toEqual(new Set([1, 2]));
    });

    test("Com magia universal e magia só divina", () => {
      const names = (type: SpellType) =>
        getAvailableSpells({ type, maximumCircle: 2 }).map((s) => s.name);
      expect(names("arcane")).toContain("Flecha de Luz");
      expect(names("divine")).toContain("Flecha de Luz");
      expect(names("divine")).toContain("Voz da Razão");
      expect(names("arcane")).not.toContain("Voz da Razão");
    });

    test("Com tipo inválido", () => {
      expect(() =>
        getAvailableSpells({ type: "unknown", maximumCircle: 1 }),
      ).toThrow("Tipo de magia inválido.");
    });

    test("Com círculo máximo inválido", () => {
      for (const maximumCircle of [0, 6, 1.5]) {
        expect(() =>
          getAvailableSpells({ type: "arcane", maximumCircle }),
        ).toThrow("O círculo máximo deve estar entre 1 e 5.");
      }
    });
  });
});
