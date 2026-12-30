import orchestrator from "@/tests/orchestrator.ts";

const SERVICE_NAMES = ["cloudinary", "email", "pocketdecks", "scryfall"];

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

async function getServices(headers?: Record<string, string>) {
  return fetch(`${orchestrator.API_URL}/status/services`, { headers });
}

describe("GET /api/v1/status/services", () => {
  describe("Usuário anônimo", () => {
    test("Só com a situação de cada serviço", async () => {
      const response = await getServices();
      expect(response.status).toBe(200);
      expect(response.headers.get("Cache-Control")).toBe("no-store");

      const responseBody = await response.json();

      expect(new Date(responseBody.updated_at).toISOString()).toBe(
        responseBody.updated_at,
      );
      expect(Object.keys(responseBody.services).sort()).toEqual(SERVICE_NAMES);
      for (const service of Object.values(responseBody.services)) {
        expect(service).toEqual({ is_available: expect.any(Boolean) });
      }
      // O servidor de e-mail dos testes está sempre no ar.
      expect(responseBody.services.email.is_available).toBe(true);
    });

    test("Sem verificar de novo a cada pedido", async () => {
      const first = await (await getServices()).json();
      const second = await (await getServices()).json();

      expect(second).toEqual(first);
    });

    test("Com uma sessão inválida", async () => {
      const response = await getServices({ Cookie: "session_id=invalida" });

      expect(response.status).toBe(200);
      expect(response.headers.get("set-cookie")).toContain(
        "session_id=invalid",
      );
    });
  });

  describe("Usuário com `read:status:all`", () => {
    test("Com o tempo de resposta e o motivo", async () => {
      const createdUser = await orchestrator.createUser();
      await orchestrator.activateUser(createdUser);
      await orchestrator.addFeaturesToUser(createdUser, ["read:status:all"]);
      const sessionObject = await orchestrator.createSession(createdUser);

      const response = await getServices({
        Cookie: `session_id=${sessionObject.token}`,
      });
      const { services } = await response.json();

      expect(services.email).toEqual({
        is_available: true,
        response_time_in_milliseconds: expect.any(Number),
        reason: null,
      });
    });
  });
});
