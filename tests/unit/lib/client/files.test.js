import { jest } from "@jest/globals";
import {
  downloadBlob,
  getFormattedTimestamp,
  hasFileExtension,
  readTextFile,
} from "@/lib/client/files.js";

describe("lib/client/files.js", () => {
  describe(".getFormattedTimestamp()", () => {
    test("Formata como AAAAMMDDHHmmSS", () => {
      expect(getFormattedTimestamp(new Date(2026, 6, 30, 14, 5, 9))).toBe(
        "20260730140509",
      );
    });
  });

  describe(".downloadBlob()", () => {
    afterEach(() => {
      jest.useRealTimers();
      delete globalThis.document;
      jest.restoreAllMocks();
    });

    test("Cria o link, clica e libera a URL depois de 1 segundo", () => {
      jest.useFakeTimers();
      const link = { click: jest.fn() };
      globalThis.document = { createElement: jest.fn().mockReturnValue(link) };
      jest.spyOn(URL, "createObjectURL").mockReturnValue("blob:teste");
      const revokeMock = jest
        .spyOn(URL, "revokeObjectURL")
        .mockImplementation();

      downloadBlob(new Blob(["conteúdo"]), "arquivo.txt");

      expect(link).toMatchObject({
        href: "blob:teste",
        download: "arquivo.txt",
      });
      expect(link.click).toHaveBeenCalledTimes(1);
      expect(revokeMock).not.toHaveBeenCalled();

      jest.advanceTimersByTime(1000);

      expect(revokeMock).toHaveBeenCalledWith("blob:teste");
    });
  });

  describe(".hasFileExtension()", () => {
    test("Compara a extensão sem diferenciar maiúsculas", () => {
      expect(hasFileExtension({ name: "DADOS.CSV" }, ".csv")).toBe(true);
      expect(hasFileExtension({ name: "dados.json" }, ".csv")).toBe(false);
    });

    test("Aceita ausência de arquivo", () => {
      expect(hasFileExtension(undefined, ".csv")).toBe(false);
      expect(hasFileExtension(null, ".csv")).toBe(false);
    });
  });

  describe(".readTextFile()", () => {
    class FakeReader {
      readAsText(file, encoding) {
        if (file.fail) {
          this.error = new Error("falhou");
          this.onerror();
          return;
        }
        this.onload({ target: { result: `${encoding}: ${file.text}` } });
      }
    }

    beforeEach(() => {
      global.FileReader = FakeReader;
    });

    afterEach(() => {
      delete global.FileReader;
    });

    test("Devolve o texto na codificação informada, ou em UTF-8 por padrão", async () => {
      await expect(readTextFile({ text: "a;b" })).resolves.toBe("UTF-8: a;b");
      await expect(readTextFile({ text: "a;b" }, "ISO-8859-1")).resolves.toBe(
        "ISO-8859-1: a;b",
      );
    });

    test("Rejeita quando a leitura falha", async () => {
      await expect(readTextFile({ fail: true })).rejects.toThrow("falhou");
    });
  });
});
