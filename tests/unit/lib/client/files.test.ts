import { jest } from "@jest/globals";
import {
  addPdfFiles,
  downloadBlob,
  formatFileSize,
  getFormattedTimestamp,
  hasFileExtension,
  readTextFile,
} from "@/lib/client/files.ts";

type Added = { ok: true; files: { name: string }[] };

describe("lib/client/files.ts", () => {
  describe(".addPdfFiles()", () => {
    test("Aceita arquivos PDF com extensão em qualquer caixa", () => {
      const result = addPdfFiles(
        [],
        [{ name: "a.PDF" }, { name: "b.txt" }, { name: "c.pdf" }],
      ) as Added;

      expect(result.ok).toBe(true);
      expect(result.files.map((file) => file.name)).toEqual(["a.PDF", "c.pdf"]);
    });

    test("Rejeita uma seleção sem arquivos PDF", () => {
      expect(addPdfFiles([], [{ name: "arquivo.txt" }])).toEqual({
        ok: false,
        error: "Por favor, selecione apenas arquivos .pdf.",
      });
    });

    test("Não adiciona novamente o mesmo arquivo", () => {
      const current = [{ name: "arquivo.pdf", size: 100, lastModified: 10 }];
      const result = addPdfFiles(current, [
        { name: "arquivo.pdf", size: 100, lastModified: 10 },
        { name: "outro.pdf", size: 200, lastModified: 10 },
      ]) as Added;

      expect(result.files).toHaveLength(2);
    });

    test("Permite arquivos diferentes com o mesmo nome", () => {
      const result = addPdfFiles(
        [{ name: "arquivo.pdf", size: 100, lastModified: 10 }],
        [{ name: "arquivo.pdf", size: 200, lastModified: 10 }],
      ) as Added;

      expect(result.files).toHaveLength(2);
    });
  });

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
      Reflect.deleteProperty(globalThis, "document");
      jest.restoreAllMocks();
    });

    test("Cria o link, clica e libera a URL depois de 1 segundo", () => {
      jest.useFakeTimers();
      const link = { click: jest.fn() };
      globalThis.document = {
        createElement: jest.fn().mockReturnValue(link),
      } as unknown as Document;
      jest.spyOn(URL, "createObjectURL").mockReturnValue("blob:teste");
      const revokeMock = jest
        .spyOn(URL, "revokeObjectURL")
        .mockImplementation(() => {});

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
      declare error: Error;
      declare onerror: () => void;
      declare onload: (event: { target: { result: string } }) => void;

      readAsText(file: { fail?: boolean; text?: string }, encoding: string) {
        if (file.fail) {
          this.error = new Error("falhou");
          this.onerror();
          return;
        }
        this.onload({ target: { result: `${encoding}: ${file.text}` } });
      }
    }

    beforeEach(() => {
      global.FileReader = FakeReader as unknown as typeof FileReader;
    });

    afterEach(() => {
      Reflect.deleteProperty(global, "FileReader");
    });

    test("Devolve o texto na codificação informada, ou em UTF-8 por padrão", async () => {
      await expect(
        readTextFile({ text: "a;b" } as unknown as File),
      ).resolves.toBe("UTF-8: a;b");
      await expect(
        readTextFile({ text: "a;b" } as unknown as File, "ISO-8859-1"),
      ).resolves.toBe("ISO-8859-1: a;b");
    });

    test("Rejeita quando a leitura falha", async () => {
      await expect(
        readTextFile({ fail: true } as unknown as File),
      ).rejects.toThrow("falhou");
    });
  });

  describe(".formatFileSize()", () => {
    test("Usa B, KB e MB", () => {
      expect(formatFileSize(512)).toBe("512 B");
      expect(formatFileSize(1536)).toBe("1,5 KB");
      expect(formatFileSize(5 * 1024 * 1024)).toBe("5,0 MB");
    });
  });
});
