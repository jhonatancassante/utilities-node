import {
  SOURCE_ATLAS_OF_ARTON,
  SOURCE_GODS_OF_ARTON,
  SOURCE_HEROES_OF_ARTON,
  SOURCE_MINOR_GODS,
  SOURCE_BASE_BOOK,
  SOURCE_THREATS_OF_ARTON,
  allSourceIds,
  bookSources,
  filterBySource,
  getSourceName,
  isSourceEnabled,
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

  test("Identifica Ameaças de Arton", () => {
    expect(SOURCE_THREATS_OF_ARTON).toBe("ameacas-de-arton");
    expect(getSourceName(SOURCE_THREATS_OF_ARTON)).toBe("Ameaças de Arton");
    expect(allSourceIds).toEqual([
      SOURCE_BASE_BOOK,
      SOURCE_THREATS_OF_ARTON,
      SOURCE_ATLAS_OF_ARTON,
      SOURCE_GODS_OF_ARTON,
      SOURCE_HEROES_OF_ARTON,
      SOURCE_MINOR_GODS,
    ]);
  });

  test("Identifica Deuses de Arton", () => {
    expect(SOURCE_GODS_OF_ARTON).toBe("deuses-de-arton");
    expect(getSourceName(SOURCE_GODS_OF_ARTON)).toBe("Deuses de Arton");
  });

  test("Identifica Heróis de Arton", () => {
    expect(SOURCE_HEROES_OF_ARTON).toBe("herois-de-arton");
    expect(getSourceName(SOURCE_HEROES_OF_ARTON)).toBe("Heróis de Arton");
  });

  test("Identifica o Atlas de Arton", () => {
    expect(SOURCE_ATLAS_OF_ARTON).toBe("atlas-de-arton");
    expect(getSourceName(SOURCE_ATLAS_OF_ARTON)).toBe("Atlas de Arton");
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
      "Todas as entradas de %s têm uma fonte conhecida",
      (_, entries) => {
        expect(entries.length).toBeGreaterThan(0);
        expect(entries.filter(({ source }) => !bookSources[source])).toEqual(
          [],
        );
      },
    );

    const baseOnlyCatalogs = {
      raças: Object.values(races),
      classes: Object.values(classes),
      "poderes de classe": Object.values(classPowers).flat(),
      "poderes gerais": Object.values(generalPowers),
      "poderes de origem": Object.values(originPowers),
      "poderes da Tormenta": Object.values(tormentaPowers),
      "poderes concedidos": Object.values(grantedPowers),
      origens: origins,
      armas: weapons,
      munições: ammunition,
    };

    test.each(Object.entries(baseOnlyCatalogs))(
      "As entradas de %s do Livro Base continuam presentes",
      (_, entries) => {
        expect(
          entries.filter(({ source }) => source === SOURCE_BASE_BOOK).length,
        ).toBeGreaterThan(0);
      },
    );
  });

  describe("Filtro por livro", () => {
    const entries = [
      { id: "a", source: SOURCE_BASE_BOOK },
      { id: "b", source: SOURCE_THREATS_OF_ARTON },
      { id: "c" },
    ];

    test("Sem lista de fontes, tudo é liberado", () => {
      expect(isSourceEnabled(SOURCE_THREATS_OF_ARTON, undefined)).toBe(true);
      expect(filterBySource(entries, undefined)).toBe(entries);
    });

    test("Filtra pela fonte e trata entrada sem fonte como Livro Base", () => {
      expect(
        filterBySource(entries, [SOURCE_BASE_BOOK]).map(({ id }) => id),
      ).toEqual(["a", "c"]);
      expect(
        filterBySource(entries, [SOURCE_THREATS_OF_ARTON]).map(({ id }) => id),
      ).toEqual(["b"]);
    });

    test("Nunca remove o que já foi escolhido", () => {
      expect(
        filterBySource(entries, [SOURCE_BASE_BOOK], ["b"]).map(({ id }) => id),
      ).toEqual(["a", "b", "c"]);
    });
  });
});
