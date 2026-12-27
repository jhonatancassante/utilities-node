import nextConfig from "@/next.config.js";

describe("next.config.js", () => {
  describe(".headers()", () => {
    async function getHeader(key) {
      const rules = await nextConfig.headers();
      return rules
        .flatMap((rule) => rule.headers)
        .find((header) => header.key === key)?.value;
    }

    test("Permite que o próprio site mostre o PDF do Diário Oficial", async () => {
      expect(await getHeader("X-Frame-Options")).toBe("SAMEORIGIN");
    });
  });
});
