import {
  filterOptions,
  normalizeSearch,
} from "@/features/character-sheet/components/PowerChoiceList";

describe("features/character-sheet/components/PowerChoiceList/index.tsx", () => {
  describe(".normalizeSearch()", () => {
    test("Com acentos, maiúsculas e espaços", () => {
      expect(normalizeSearch("  Ação ")).toBe("acao");
    });
  });

  describe(".filterOptions()", () => {
    test("Com busca por parte do nome e busca vazia", () => {
      const options = [{ name: "Acuidade com Arma" }, { name: "Esquiva" }];
      expect(filterOptions(options, "acui")).toEqual([options[0]]);
      expect(filterOptions(options, "")).toEqual(options);
    });
  });
});
