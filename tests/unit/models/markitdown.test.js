import { jest } from "@jest/globals";

import database from "@/infra/database.js";
import { ConfigurationError, ValidationError } from "@/infra/errors.js";
import markitdown from "@/models/markitdown.js";

const MEGABYTE = 1024 * 1024;

describe("models/markitdown.js", () => {
  describe(".validateUploadRequest()", () => {
    test("Pedido válido", () => {
      expect(
        markitdown.validateUploadRequest({
          filename: "Relatório Final.PDF",
          size: 5 * MEGABYTE,
        }),
      ).toEqual({ size: 5 * MEGABYTE, extension: ".pdf" });
    });

    test("Com caminho no nome do arquivo", () => {
      expect(
        markitdown.validateUploadRequest({
          filename: "C:\\pasta\\dados.csv",
          size: 10,
        }),
      ).toEqual({ size: 10, extension: ".csv" });
    });

    test("Sem corpo", () => {
      expect(() => markitdown.validateUploadRequest()).toThrow(ValidationError);
    });

    test("Sem nome do arquivo", () => {
      expect(() =>
        markitdown.validateUploadRequest({ filename: " ", size: 10 }),
      ).toThrow(ValidationError);
    });

    test("Com tamanho inválido", () => {
      for (const size of [0, -1, 1.5, "10", null]) {
        expect(() =>
          markitdown.validateUploadRequest({ filename: "a.pdf", size }),
        ).toThrow(ValidationError);
      }
    });

    test("Com extensão não suportada", () => {
      expect(() =>
        markitdown.validateUploadRequest({ filename: "foto.png", size: 10 }),
      ).toThrow(ValidationError);
    });

    test("Sem extensão", () => {
      expect(() =>
        markitdown.validateUploadRequest({ filename: "arquivo", size: 10 }),
      ).toThrow(ValidationError);
    });

    test("Com 100 MB exatos", () => {
      expect(
        markitdown.validateUploadRequest({
          filename: "grande.pdf",
          size: 100 * MEGABYTE,
        }).size,
      ).toBe(100 * MEGABYTE);
    });

    test("Com mais de 100 MB", () => {
      expect(() =>
        markitdown.validateUploadRequest({
          filename: "grande.pdf",
          size: 100 * MEGABYTE + 1,
        }),
      ).toThrow(ValidationError);
    });
  });

  describe(".createUploadTicket()", () => {
    const { MARKITDOWN_SIGNING_SECRET: originalSecret } = process.env;

    afterEach(() => {
      process.env.MARKITDOWN_SIGNING_SECRET = originalSecret;
      jest.restoreAllMocks();
    });

    test("Sem o segredo configurado, não consome a cota do mês", async () => {
      process.env.MARKITDOWN_SIGNING_SECRET = "";
      const querySpy = jest
        .spyOn(database, "query")
        .mockResolvedValue({ rows: [], rowCount: 1 });

      await expect(
        markitdown.createUploadTicket(
          { id: "user-1" },
          { filename: "a.pdf", size: 10 },
        ),
      ).rejects.toThrow(ConfigurationError);
      expect(querySpy).not.toHaveBeenCalled();
    });
  });
});
