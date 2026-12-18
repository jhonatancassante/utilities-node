import {
  CRAFT_OPTIONS,
  craftMatches,
  getCraftName,
  normalizeCraftSpecialization,
  toCraftList,
} from "@/features/character-sheet/lib/rules/craft.js";

describe("features/character-sheet/lib/rules/craft.js", () => {
  describe("CRAFT_OPTIONS", () => {
    test("Oferece os 20 ofícios da lista com ids únicos", () => {
      expect(CRAFT_OPTIONS).toHaveLength(20);
      expect(new Set(CRAFT_OPTIONS.map(({ id }) => id)).size).toBe(20);
    });
  });

  describe(".normalizeCraftSpecialization()", () => {
    test("Converte nomes, apelidos antigos e acentos para o id canônico", () => {
      expect(normalizeCraftSpecialization(" Alquimista ")).toBe("alchemist");
      expect(normalizeCraftSpecialization("ALQUIMIA")).toBe("alchemist");
      expect(normalizeCraftSpecialization("Mineiro")).toBe("miner");
      expect(normalizeCraftSpecialization("Artesão")).toBe("artisan");
      expect(normalizeCraftSpecialization("armorer")).toBe("armorer");
    });

    test("Mantém ofícios criados como texto normalizado", () => {
      expect(normalizeCraftSpecialization("  Cartógrafo ")).toBe("cartografo");
    });
  });

  describe(".getCraftName()", () => {
    test("Usa o rótulo da lista ou o texto digitado", () => {
      expect(getCraftName("alchemist")).toBe("Alquimia");
      expect(getCraftName("Cartógrafo")).toBe("Cartógrafo");
    });
  });

  describe(".toCraftList()", () => {
    test("Aceita lista, texto antigo e vazio", () => {
      expect(toCraftList(["a", "b"])).toEqual(["a", "b"]);
      expect(toCraftList("armeiro")).toEqual(["armeiro"]);
      expect(toCraftList(undefined)).toEqual([]);
    });
  });

  describe(".craftMatches()", () => {
    test("Reconhece o id e variações dentro de textos maiores", () => {
      expect(craftMatches("Armeiro de Tamor", "armorer")).toBe(true);
      expect(craftMatches("pintor", "armorer")).toBe(false);
    });
  });
});
