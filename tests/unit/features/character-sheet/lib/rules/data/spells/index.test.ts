import {
  getSpellId,
  spells,
} from "@/features/character-sheet/lib/rules/data/spells/index.ts";

describe("features/character-sheet/lib/rules/data/spells/index.ts", () => {
  describe(".getSpellId()", () => {
    test("Com acentos, maiúsculas e pontuação", () => {
      expect(getSpellId("Proteção Divina: Área!")).toBe("protecao-divina-area");
    });
  });

  describe("spells", () => {
    test("Com magia universal nas duas listas e magia só divina", () => {
      const types = (id: string) =>
        spells.filter((spell) => spell.id === id).map(({ type }) => type);

      expect(types("flecha-de-luz").sort()).toEqual(["arcane", "divine"]);
      expect(types("voz-da-razao")).toEqual(["divine"]);
    });
  });
});
