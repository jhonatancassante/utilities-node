import { normalizeSearchText } from "@/lib/shared/search-text.ts";

describe("lib/shared/search-text.ts", () => {
  describe(".normalizeSearchText()", () => {
    test("Com acentos e maiúsculas", () => {
      expect(normalizeSearchText("Ação Rápida")).toBe("acao rapida");
    });

    test("Sem texto", () => {
      expect(normalizeSearchText(undefined)).toBe("");
      expect(normalizeSearchText(null)).toBe("");
    });
  });
});
