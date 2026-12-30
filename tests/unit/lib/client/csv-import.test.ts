import { parseCsvTable, readCsvFile } from "@/lib/client/csv-import.ts";

describe("lib/client/csv-import.ts", () => {
  describe(".readCsvFile()", () => {
    const latin1File = new Blob([new Uint8Array([78, 227, 111])]) as File;

    test("Lê o texto na codificação selecionada", async () => {
      await expect(readCsvFile(latin1File, "windows-1252")).resolves.toBe(
        "Não",
      );
    });

    test("Com codificação diferente da selecionada", async () => {
      await expect(readCsvFile(latin1File, "utf-8")).rejects.toThrow(
        "O arquivo não corresponde à codificação selecionada (utf-8).",
      );
    });
  });

  describe(".parseCsvTable()", () => {
    const options = { delimiter: ";", fields: { Ano: "year" }, maxRecords: 2 };

    test("Com a quantidade máxima de registros", () => {
      expect(parseCsvTable("ANO\n2025\n 2026 ", options)).toEqual([
        { rowNumber: 2, values: { year: "2025" } },
        { rowNumber: 3, values: { year: "2026" } },
      ]);
    });

    test("Acima da quantidade máxima de registros", () => {
      expect(() => parseCsvTable("Ano\n1\n2\n3", options)).toThrow(
        "O limite por importação é de 2 registros.",
      );
    });

    test("Só com o cabeçalho", () => {
      expect(() => parseCsvTable("Ano\n", options)).toThrow(
        "O arquivo precisa conter cabeçalho e ao menos um registro.",
      );
    });
  });
});
