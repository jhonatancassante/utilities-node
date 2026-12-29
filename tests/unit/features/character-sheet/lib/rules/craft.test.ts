import {
  craftMatches,
  getCraftErrorIndex,
  getCraftName,
  normalizeCraftSpecialization,
  toCraftList,
  toCraftSkillIds,
} from "@/features/character-sheet/lib/rules/craft.js";

describe("features/character-sheet/lib/rules/craft.js", () => {
  describe(".normalizeCraftSpecialization()", () => {
    test("Com nomes, apelidos antigos e acentos", () => {
      expect(normalizeCraftSpecialization(" Alquimista ")).toBe("alchemist");
      expect(normalizeCraftSpecialization("ALQUIMIA")).toBe("alchemist");
      expect(normalizeCraftSpecialization("Mineiro")).toBe("miner");
      expect(normalizeCraftSpecialization("Artesão")).toBe("artisan");
      expect(normalizeCraftSpecialization("armorer")).toBe("armorer");
    });

    test("Com ofício criado pelo jogador", () => {
      expect(normalizeCraftSpecialization("  Cartógrafo ")).toBe("cartografo");
    });
  });

  describe(".getCraftName()", () => {
    test("Com ofício da lista e com texto digitado", () => {
      expect(getCraftName("alchemist")).toBe("Alquimia");
      expect(getCraftName("Cartógrafo")).toBe("Cartógrafo");
    });
  });

  describe(".toCraftList()", () => {
    test("Com lista, texto antigo e vazio", () => {
      expect(toCraftList(["a", "b"])).toEqual(["a", "b"]);
      expect(toCraftList("armeiro")).toEqual(["armeiro"]);
      expect(toCraftList(undefined)).toEqual([]);
    });
  });

  describe(".getCraftErrorIndex()", () => {
    test("Com um Ofício vazio e com dois iguais", () => {
      expect(getCraftErrorIndex([], 1)).toBe(0);
      expect(getCraftErrorIndex(["ferreiro", " "], 2)).toBe(1);
      expect(getCraftErrorIndex(["ferreiro", "ferreiro"], 2)).toBe(1);
    });
  });

  describe(".craftMatches()", () => {
    test("Com o ofício dentro de um texto maior", () => {
      expect(craftMatches("Armeiro de Tamor", "armorer")).toBe(true);
      expect(craftMatches("pintor", "armorer")).toBe(false);
    });
  });

  describe(".toCraftSkillIds()", () => {
    test("Com ofícios repetidos, criados e vazios", () => {
      expect(toCraftSkillIds(["Escriba", "scribe", "Cartógrafo", ""])).toEqual([
        "craft-scribe",
        "craft-cartografo",
      ]);
    });
  });
});
