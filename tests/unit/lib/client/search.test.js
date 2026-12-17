import { matchesSearch, normalizeSearchText } from "@/lib/client/search.js";

describe("lib/client/search.js", () => {
  describe(".normalizeSearchText()", () => {
    test("Com acentos e maiúsculas", () => {
      expect(normalizeSearchText("Ação Rápida")).toBe("acao rapida");
    });

    test("Sem texto", () => {
      expect(normalizeSearchText(undefined)).toBe("");
      expect(normalizeSearchText(null)).toBe("");
    });
  });

  describe(".matchesSearch()", () => {
    const fields = ["jhonatan", "Jhonatan Cassante", "contato@exemplo.com"];

    test("Com busca vazia", () => {
      expect(matchesSearch(fields, "")).toBe(true);
      expect(matchesSearch(fields, "   ")).toBe(true);
    });

    test("Com parte do nome, sem diferenciar acento ou maiúscula", () => {
      expect(matchesSearch(fields, "CASSANTE")).toBe(true);
      expect(matchesSearch(["José"], "jose")).toBe(true);
    });

    test("Com parte do e-mail", () => {
      expect(matchesSearch(fields, "@exemplo")).toBe(true);
    });

    test("Com texto que não aparece em nenhum campo", () => {
      expect(matchesSearch(fields, "maria")).toBe(false);
    });

    test("Com campos vazios", () => {
      expect(matchesSearch([undefined, null, "Ana"], "ana")).toBe(true);
    });
  });
});
