import { validateImageUrl } from "@/features/character-sheet/lib/rules/character-image.js";

describe("features/character-sheet/lib/rules/character-image.js", () => {
  describe(".validateImageUrl()", () => {
    test("Com o campo vazio", () => {
      expect(validateImageUrl("")).toMatchObject({ valid: true, url: "" });
    });

    test.each([
      "https://exemplo.com/a.png",
      "http://exemplo.com/a.JPG?x=1",
      "https://exemplo.com/img/a.webp",
    ])("Com endereço aceito: %s", (url) => {
      expect(validateImageUrl(url).valid).toBe(true);
    });

    test.each([
      "javascript:alert(1)",
      "data:image/png;base64,AAAA",
      "ftp://exemplo.com/a.png",
      "https://exemplo.com/a.gif",
      "https://exemplo.com/pagina",
      "isso não é url",
    ])("Com endereço recusado: %s", (url) => {
      expect(validateImageUrl(url).valid).toBe(false);
    });
  });
});
