import fs from "node:fs";
import path from "node:path";

import nextConfig from "@/next.config.ts";

describe("next.config.ts", () => {
  describe(".redirects()", () => {
    test.each([
      ["/cadastro", "/signup", "app/signup/page.tsx"],
      [
        "/cadastro/ativar/:token_id",
        "/signup/activate/:token_id",
        "app/signup/activate/[token_id]/page.tsx",
      ],
      ["/perfil", "/profile", "app/profile/page.tsx"],
      [
        "/perfil/confirmar-email/:token_id",
        "/profile/confirm-email/:token_id",
        "app/profile/confirm-email/[token_id]/page.tsx",
      ],
      [
        "/diario-oficial/edicao-0012026",
        "/official-gazette/edition-0012026",
        "app/official-gazette/edition-0012026/page.tsx",
      ],
      [
        "/diario-oficial/edicao-0012026/:file",
        "/official-gazette/edition-0012026/:file",
        "public/official-gazette/edition-0012026/diario-oficial-edicao-0012026.pdf",
      ],
    ])("%s leva a %s, que existe", async (source, destination, file) => {
      const redirects = await nextConfig.redirects();

      expect(redirects).toContainEqual({
        source,
        destination,
        permanent: true,
      });
      expect(fs.existsSync(path.join(process.cwd(), file))).toBe(true);
    });
  });

  describe(".headers()", () => {
    // Os tipos do Next declaram `NODE_ENV` como somente leitura.
    const env: Record<string, string | undefined> = process.env;
    const originalNodeEnv = process.env.NODE_ENV;
    const originalMarkitdownUrl = process.env.NEXT_PUBLIC_MARKITDOWN_API_URL;

    afterEach(() => {
      env.NODE_ENV = originalNodeEnv;
      if (originalMarkitdownUrl === undefined) {
        delete process.env.NEXT_PUBLIC_MARKITDOWN_API_URL;
      } else {
        process.env.NEXT_PUBLIC_MARKITDOWN_API_URL = originalMarkitdownUrl;
      }
    });

    async function getHeader(key: string) {
      const rules = await nextConfig.headers();
      return rules
        .flatMap((rule) => rule.headers)
        .find((header) => header.key === key)?.value;
    }

    test("Permite que o próprio site mostre o PDF do Diário Oficial", async () => {
      expect(await getHeader("X-Frame-Options")).toBe("SAMEORIGIN");
    });

    test("Libera na CSP só o domínio do conversor configurado", async () => {
      env.NODE_ENV = "production";
      process.env.NEXT_PUBLIC_MARKITDOWN_API_URL =
        "https://conversor.example.com/api/";

      expect(await getHeader("Content-Security-Policy-Report-Only")).toContain(
        "https://servicodados.ibge.gov.br https://conversor.example.com;",
      );
    });

    test("Sem o conversor configurado, monta a CSP sem o domínio dele", async () => {
      env.NODE_ENV = "production";
      delete process.env.NEXT_PUBLIC_MARKITDOWN_API_URL;

      expect(await getHeader("Content-Security-Policy-Report-Only")).toContain(
        "https://servicodados.ibge.gov.br;",
      );
    });

    test("Não envia a CSP no ambiente de desenvolvimento", async () => {
      env.NODE_ENV = "development";

      expect(
        await getHeader("Content-Security-Policy-Report-Only"),
      ).toBeUndefined();
    });
  });
});
