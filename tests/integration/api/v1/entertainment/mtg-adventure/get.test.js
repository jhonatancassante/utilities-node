import rateLimit from "@/models/rate-limit.js";
import orchestrator from "@/tests/orchestrator.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

// O sorteio depende da Scryfall e é testado, com ela simulada, em
// tests/unit/features/mtg-adventure-creator/lib/scryfall.test.js.
describe("GET /api/v1/entertainment/mtg-adventure", () => {
  describe("Usuário anônimo", () => {
    test("Acima do limite de sorteios por minuto", async () => {
      const ip = "203.0.113.20";
      for (let attempt = 0; attempt < 20; attempt++) {
        await rateLimit.consume(`mtg-adventure:${ip}:`, {
          limit: 20,
          windowInSeconds: 60,
        });
      }

      const response = await fetch(
        `${orchestrator.API_URL}/entertainment/mtg-adventure`,
        { headers: { "x-real-ip": ip } },
      );
      expect(response.status).toBe(429);
      expect(Number(response.headers.get("Retry-After"))).toBeGreaterThan(0);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "QuotaExceededError",
        message: "Muitas tentativas em pouco tempo.",
        action: "Aguarde 1 minuto(s) e tente novamente.",
        status_code: 429,
      });
    });
  });
});
