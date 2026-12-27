import nextConfig from "@/next.config.js";

describe("next.config.js", () => {
  describe(".headers()", () => {
    const originalNodeEnv = process.env.NODE_ENV;
    const originalMarkitdownUrl = process.env.NEXT_PUBLIC_MARKITDOWN_API_URL;

    afterEach(() => {
      process.env.NODE_ENV = originalNodeEnv;
      if (originalMarkitdownUrl === undefined) {
        delete process.env.NEXT_PUBLIC_MARKITDOWN_API_URL;
      } else {
        process.env.NEXT_PUBLIC_MARKITDOWN_API_URL = originalMarkitdownUrl;
      }
    });

    async function getHeader(key) {
      const rules = await nextConfig.headers();
      return rules
        .flatMap((rule) => rule.headers)
        .find((header) => header.key === key)?.value;
    }

    test("Permite que o próprio site mostre o PDF do Diário Oficial", async () => {
      expect(await getHeader("X-Frame-Options")).toBe("SAMEORIGIN");
    });

    test("Libera na CSP só o domínio do conversor configurado", async () => {
      process.env.NODE_ENV = "production";
      process.env.NEXT_PUBLIC_MARKITDOWN_API_URL =
        "https://conversor.example.com/api/";

      expect(await getHeader("Content-Security-Policy-Report-Only")).toContain(
        "https://servicodados.ibge.gov.br https://conversor.example.com;",
      );
    });

    test("Sem o conversor configurado, monta a CSP sem o domínio dele", async () => {
      process.env.NODE_ENV = "production";
      delete process.env.NEXT_PUBLIC_MARKITDOWN_API_URL;

      expect(await getHeader("Content-Security-Policy-Report-Only")).toContain(
        "https://servicodados.ibge.gov.br;",
      );
    });

    test("Não envia a CSP no ambiente de desenvolvimento", async () => {
      process.env.NODE_ENV = "development";

      expect(
        await getHeader("Content-Security-Policy-Report-Only"),
      ).toBeUndefined();
    });
  });
});
