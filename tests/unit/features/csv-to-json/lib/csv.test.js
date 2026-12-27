import { createJson, parseCsv } from "@/features/csv-to-json/lib/csv.js";

describe("features/csv-to-json/lib/csv.js", () => {
  describe(".parseCsv()", () => {
    test("Interpreta CSV separado por ponto e vírgula", () => {
      const result = parseCsv("nome;idade\nAna;30\nBruno;25", ";");

      expect(result).toEqual({
        data: [
          { nome: "Ana", idade: "30" },
          { nome: "Bruno", idade: "25" },
        ],
        fields: ["nome", "idade"],
        error: "",
      });
    });

    test("Detecta automaticamente o delimitador", () => {
      const result = parseCsv("nome,idade\nAna,30");

      expect(result.fields).toEqual(["nome", "idade"]);
      expect(result.data).toEqual([{ nome: "Ana", idade: "30" }]);
    });

    test("Renomeia cabeçalhos duplicados sem perder os valores", () => {
      const result = parseCsv("nome;nome;idade\nAna;Maria;30", ";");

      expect(result.fields).toEqual(["nome", "nome (2)", "idade"]);
      expect(result.data).toEqual([
        { nome: "Ana", "nome (2)": "Maria", idade: "30" },
      ]);
      expect(result.error).toBe("");
    });

    test("Interpreta campos entre aspas que contêm delimitadores", () => {
      const result = parseCsv('nome;observacao\nAna;"São Paulo; SP"', ";");

      expect(result.data).toEqual([
        { nome: "Ana", observacao: "São Paulo; SP" },
      ]);
    });

    test("Preserva quebras de linha dentro de campos entre aspas", () => {
      const result = parseCsv('nome;observacao\nAna;"Linha 1\nLinha 2"', ";");

      expect(result.data).toEqual([
        { nome: "Ana", observacao: "Linha 1\nLinha 2" },
      ]);
    });

    test("Ignora linhas vazias", () => {
      const result = parseCsv("nome;idade\nAna;30\n\n");

      expect(result.data).toEqual([{ nome: "Ana", idade: "30" }]);
    });

    test("Com uma coluna só, não acusa erro", () => {
      expect(parseCsv("nome\nAna\nBia")).toEqual({
        data: [{ nome: "Ana" }, { nome: "Bia" }],
        fields: ["nome"],
        error: "",
      });
    });

    test("Com separador de tabulação", () => {
      expect(parseCsv("nome\tidade\nAna\t30", "\t").data).toEqual([
        { nome: "Ana", idade: "30" },
      ]);
    });

    test("Com mais valores do que o cabeçalho, avisa quantas linhas", () => {
      expect(parseCsv("a;b\n1;2;3\n4;5", ";").error).toBe(
        "Linhas com mais valores do que o cabeçalho: 1. Os valores a mais ficaram de fora.",
      );
    });

    test("Com aspas sem par", () => {
      expect(parseCsv('a;b\n1;"2\n3;4', ";").error).toBe(
        "Há aspas sem par no arquivo, e algumas linhas podem ter saído juntas. Confira o resultado.",
      );
    });
  });

  describe(".createJson()", () => {
    test("Gera JSON somente com as colunas selecionadas", () => {
      const json = createJson(
        [
          { nome: " Ana ", idade: "30", cidade: "Campinas" },
          { nome: "Bruno", idade: "25", cidade: "Sumaré" },
        ],
        ["nome", "cidade"],
      );

      expect(JSON.parse(json)).toEqual([
        { nome: "Ana", cidade: "Campinas" },
        { nome: "Bruno", cidade: "Sumaré" },
      ]);
    });

    test("Retorna string vazia sem registros ou colunas", () => {
      expect(createJson([], ["nome"])).toBe("");
      expect(createJson([{ nome: "Ana" }], [])).toBe("");
    });

    test("Substitui valores nulos por string vazia", () => {
      const json = createJson([{ nome: null }], ["nome"]);

      expect(JSON.parse(json)).toEqual([{ nome: "" }]);
    });
  });
});
