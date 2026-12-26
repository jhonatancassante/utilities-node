import orchestrator from "tests/orchestrator.js";
import assessedValue from "@/models/assessed-value.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/v1/admin/assessed-values", () => {
  describe("Usuário anônimo", () => {
    test("Consultando os valores venais", async () => {
      const response = await fetch(
        `${orchestrator.API_URL}/admin/assessed-values`,
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "read:assessed_value".',
        status_code: 403,
      });
    });
  });

  describe("Usuário padrão", () => {
    test("Consultando os valores venais", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/assessed-values`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "read:assessed_value".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Consultando os registros ativos, do exercício mais novo ao mais antigo, com saída filtrada", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:assessed_value",
      ]);
      const older = await assessedValue.create({ year: 2024 });
      const newer = await assessedValue.create({
        year: 2026,
        decree: "12345",
        sector_1: 123.45,
      });
      const removed = await assessedValue.create({ year: 2025 });
      await assessedValue.delete(removed.id);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/assessed-values`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody.map((item) => item.id)).toEqual([newer.id, older.id]);
      expect(responseBody[0]).toMatchObject({
        year: 2026,
        decree: "12345",
        sector_1: "123.45",
        created_at: newer.created_at.toISOString(),
        updated_at: newer.updated_at.toISOString(),
      });
      expect(responseBody[0]).not.toHaveProperty("deleted_at");
    });
  });
});
