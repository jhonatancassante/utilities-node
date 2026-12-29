import { normalizeUrl } from "@/features/qr-code/lib/url.ts";

describe("features/qr-code/lib/url.ts", () => {
  describe(".normalizeUrl()", () => {
    test("Link vazio", () => {
      expect(normalizeUrl("   ")).toEqual({
        ok: false,
        error: "Digite o link que deseja codificar.",
      });
    });

    test("Valor indefinido", () => {
      expect(normalizeUrl(undefined).ok).toBe(false);
    });

    test("Link completo com https", () => {
      expect(normalizeUrl(" https://exemplo.com/pagina?a=1 ")).toEqual({
        ok: true,
        value: "https://exemplo.com/pagina?a=1",
      });
    });

    test("Link sem protocolo recebe https://", () => {
      expect(normalizeUrl("exemplo.com")).toEqual({
        ok: true,
        value: "https://exemplo.com",
      });
    });

    test("Texto que não é um endereço", () => {
      expect(normalizeUrl("texto qualquer").ok).toBe(false);
      expect(normalizeUrl("palavra").ok).toBe(false);
    });

    test.each([
      "mailto:ana@exemplo.com",
      "ana@exemplo.com",
      "https://ana@exemplo.com",
    ])("Endereço de e-mail ou com usuário (%s)", (input) => {
      expect(normalizeUrl(input).ok).toBe(false);
    });

    test("Link com @ no caminho", () => {
      expect(normalizeUrl("https://exemplo.com/@ana").ok).toBe(true);
    });

    test("Protocolo não permitido", () => {
      expect(normalizeUrl("javascript://exemplo.com").ok).toBe(false);
      expect(normalizeUrl("ftp://exemplo.com").ok).toBe(false);
    });

    test("Com o maior link que cabe no QR code e com um byte a mais", () => {
      const longest = "https://a.co/" + "x".repeat(1260);

      expect(normalizeUrl(longest)).toEqual({ ok: true, value: longest });
      expect(normalizeUrl(longest + "x")).toEqual({
        ok: false,
        error: "O link é longo demais para um QR code. Use um link mais curto.",
      });
    });
  });
});
