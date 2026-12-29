import * as catalogs from "@/features/character-sheet/lib/rules/data/index.ts";
import {
  SOURCE_BASE_BOOK,
  SOURCE_THREATS_OF_ARTON,
  bookSources,
  filterBySource,
  getSourceName,
  isSourceEnabled,
  type SourceId,
} from "@/features/character-sheet/lib/rules/data/sources.ts";

const entries = [
  { id: "a", source: SOURCE_BASE_BOOK },
  { id: "b", source: SOURCE_THREATS_OF_ARTON },
  { id: "c" },
];

describe("features/character-sheet/lib/rules/data/sources.ts", () => {
  describe("bookSources", () => {
    test("Todas as entradas dos catálogos têm uma fonte conhecida", () => {
      const {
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
      } = catalogs;
      const broken = [
        ammunition,
        armors,
        ...Object.values(classPowers),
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
      ]
        .flatMap((catalog): { id: string; source: SourceId }[] =>
          Object.values(catalog),
        )
        .filter(({ source }) => !bookSources[source]);
      expect(broken.map(({ id }) => id)).toEqual([]);
    });
  });

  describe(".getSourceName()", () => {
    test("Com fonte desconhecida", () => {
      expect(getSourceName("outra")).toBe("");
      // @ts-expect-error item sem fonte
      expect(getSourceName(undefined)).toBe("");
    });
  });

  describe(".isSourceEnabled()", () => {
    test("Com e sem lista de fontes", () => {
      expect(isSourceEnabled(SOURCE_THREATS_OF_ARTON, undefined)).toBe(true);
      expect(isSourceEnabled(SOURCE_THREATS_OF_ARTON, [SOURCE_BASE_BOOK])).toBe(
        false,
      );
      expect(isSourceEnabled(undefined, [SOURCE_BASE_BOOK])).toBe(true);
    });
  });

  describe(".filterBySource()", () => {
    test("Sem lista de fontes", () => {
      expect(filterBySource(entries, undefined)).toBe(entries);
    });

    test("Com entrada sem fonte tratada como Livro Base", () => {
      expect(
        filterBySource(entries, [SOURCE_BASE_BOOK]).map(({ id }) => id),
      ).toEqual(["a", "c"]);
      expect(
        filterBySource(entries, [SOURCE_THREATS_OF_ARTON]).map(({ id }) => id),
      ).toEqual(["b"]);
    });

    test("Com entrada já escolhida de outra fonte", () => {
      expect(
        filterBySource(entries, [SOURCE_BASE_BOOK], ["b"]).map(({ id }) => id),
      ).toEqual(["a", "b", "c"]);
    });
  });
});
