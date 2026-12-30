import { jest } from "@jest/globals";

describe("infra/webserver.ts", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe("webserver", () => {
    test.each([
      ["teste", { NODE_ENV: "test" }, "http://localhost:3000"],
      [
        "preview da Vercel",
        {
          NODE_ENV: "production",
          VERCEL_ENV: "preview",
          VERCEL_URL: "previa.example.com",
        },
        "https://previa.example.com",
      ],
      [
        "produção",
        {
          NODE_ENV: "production",
          VERCEL_ENV: "production",
          VERCEL_URL: "interna.example.com",
        },
        "https://jhonatancassante.com.br",
      ],
    ])("Em ambiente de %s", async (_, env, origin) => {
      jest.replaceProperty(process, "env", env as NodeJS.ProcessEnv);

      // A origem é calculada no carregamento: cada ambiente precisa de uma cópia.
      jest.resetModules();
      const { default: webserver } = await import("@/infra/webserver.ts");

      expect(webserver.origin).toBe(origin);
    });
  });
});
