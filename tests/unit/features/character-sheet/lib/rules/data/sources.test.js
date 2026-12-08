import {
  SOURCE_BASE_BOOK,
  bookSources,
  getSourceName,
} from "@/features/character-sheet/lib/rules/data/sources.js";
import {
  ammunition,
  armors,
  classPowers,
  classes,
  equipmentItems,
  generalPowers,
  grantedPowers,
  origins,
  originPowers,
  specialMaterials,
  races,
  spells,
  tormentaPowers,
  weapons,
} from "@/features/character-sheet/lib/rules/data/index.js";

describe("features/character-sheet/lib/rules/data/sources.js", () => {
  test("Identifica o Livro Base", () => {
    expect(SOURCE_BASE_BOOK).toBe("livro-base");
    expect(getSourceName(SOURCE_BASE_BOOK)).toBe("Livro Base");
    expect(Object.isFrozen(bookSources)).toBe(true);
  });

  test("Retorna texto vazio para fonte desconhecida", () => {
    expect(getSourceName("outra")).toBe("");
    expect(getSourceName(undefined)).toBe("");
  });

  describe("Campo source nos catálogos", () => {
    const catalogs = {
      raças: Object.values(races),
      classes: Object.values(classes),
      magias: spells,
      "poderes de classe": Object.values(classPowers).flat(),
      "poderes gerais": Object.values(generalPowers),
      "poderes de origem": Object.values(originPowers),
      "poderes da Tormenta": Object.values(tormentaPowers),
      "poderes concedidos": Object.values(grantedPowers),
      origens: origins,
      armas: weapons,
      "armaduras e escudos": armors,
      "itens gerais": equipmentItems,
      munições: ammunition,
      "materiais especiais": specialMaterials,
    };

    test.each(Object.entries(catalogs))(
      "Todas as entradas de %s vêm do Livro Base",
      (_, entries) => {
        expect(entries.length).toBeGreaterThan(0);
        expect(
          entries.filter(({ source }) => source !== SOURCE_BASE_BOOK),
        ).toEqual([]);
      },
    );
  });
});
