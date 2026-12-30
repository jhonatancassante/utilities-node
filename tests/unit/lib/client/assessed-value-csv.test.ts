import {
  CSV_FIELDS,
  parseAssessedValuesCsv,
} from "@/lib/client/assessed-value-csv.ts";

// Monta um CSV de uma linha, só com os campos informados preenchidos.
const createCsv = (values: Record<string, string>) =>
  [
    CSV_FIELDS.join(";"),
    CSV_FIELDS.map((field) => values[field] ?? "").join(";"),
  ].join("\n");

describe("lib/client/assessed-value-csv.ts", () => {
  describe(".parseAssessedValuesCsv()", () => {
    test("Converte os números e deixa os vazios nulos", () => {
      const [record] = parseAssessedValuesCsv(
        createCsv({ year: "2026", decree: "4.500/25", sector_1: "1.234,56" }),
        ";",
      );

      expect(record).toMatchObject({
        year: 2026,
        decree: "4.500/25",
        sector_1: 1234.56,
        sector_2: null,
      });
    });

    test.each([
      [{ sector_1: "10" }, "Linha 2: o ano é obrigatório."],
      [{ year: "10000" }, "o ano deve ser um inteiro entre 1 e 9999."],
      [{ year: "2026", decree: "1".repeat(13) }, "até 12 caracteres."],
      [{ year: "2026", sector_1: "1.234" }, "inválido na coluna sector_1."],
      [{ year: "2026", sector_1: "-1" }, "inválido na coluna sector_1."],
      [{ year: "2026", sector_1: "1,2345" }, "até duas casas decimais."],
      [{ year: "2026", sector_1: "10000000000" }, "até duas casas decimais."],
    ])("Recusa %j", (values, message) => {
      expect(() => parseAssessedValuesCsv(createCsv(values), ";")).toThrow(
        message,
      );
    });
  });
});
