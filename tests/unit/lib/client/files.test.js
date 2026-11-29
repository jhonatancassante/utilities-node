import { jest } from "@jest/globals";
import { downloadBlob, getFormattedTimestamp } from "@/lib/client/files.js";

describe("lib/client/files.js", () => {
  describe("getFormattedTimestamp()", () => {
    test("Formata como AAAAMMDDHHmmSS", () => {
      expect(getFormattedTimestamp(new Date(2026, 6, 30, 14, 5, 9))).toBe(
        "20260730140509",
      );
    });
  });

  describe("downloadBlob()", () => {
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
});
