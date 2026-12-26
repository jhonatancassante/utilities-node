describe("infra/webserver.js", () => {
  const originalEnv = process.env;

  afterEach(() => {
    process.env = originalEnv;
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
      process.env = { ...originalEnv, ...env };

      // A origem é calculada no carregamento: cada ambiente precisa de uma cópia.
      const { default: webserver } = await import(
        `../../../infra/webserver.js?ambiente=${env.VERCEL_ENV}`
      );

      expect(webserver.origin).toBe(origin);
    });
  });
});
