import {
  filterBySearch,
  matchesSearch,
  normalizeSearchText,
} from "@/lib/client/search.js";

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

  describe(".filterBySearch()", () => {
    const apps = [
      { title: "Coleção do Pokémon TCG Pocket", description: "Cartas" },
      { title: "Criador de Personagens", description: "Ficha de Tormenta20" },
      { title: "Criador de Aventuras de Magic", description: "Cinco cartas" },
    ];
    const getFields = (app) => [app.title, app.description];

    test("Com busca vazia", () => {
      expect(filterBySearch(apps, "", getFields)).toEqual(apps);
    });

    test("Com termo no título, sem diferenciar acento", () => {
      expect(filterBySearch(apps, "pokemon", getFields)).toEqual([apps[0]]);
    });

    test("Com termo na descrição", () => {
      expect(filterBySearch(apps, "tormenta", getFields)).toEqual([apps[1]]);
    });

    test("Com termo em mais de um item", () => {
      expect(filterBySearch(apps, "cartas", getFields)).toEqual([
        apps[0],
        apps[2],
      ]);
    });

    test("Com termo que não existe", () => {
      expect(filterBySearch(apps, "xadrez", getFields)).toEqual([]);
    });
  });
});
