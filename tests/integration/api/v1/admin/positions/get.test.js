import orchestrator from "@/tests/orchestrator.js";
import position from "@/models/position.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/v1/admin/positions", () => {
  describe("Usuário anônimo", () => {
    test("Consultando os cargos", async () => {
      const response = await fetch(`${orchestrator.API_URL}/admin/positions`);
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action: 'Verifique se o seu usuário possui a feature "read:position".',
        status_code: 403,
      });
    });
  });

  describe("Usuário padrão", () => {
    test("Consultando os cargos", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);

      const response = await fetch(`${orchestrator.API_URL}/admin/positions`, {
        headers: { Cookie: `session_id=${session.token}` },
      });
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action: 'Verifique se o seu usuário possui a feature "read:position".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Consultando os cargos ativos em ordem alfabética, com saída filtrada", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:position",
      ]);
      const second = await position.create({ name: "Fiscal" });
      const first = await position.create({ name: "Escriturário" });
      const deleted = await position.create({ name: "Cargo excluído" });
      await position.delete(deleted.id);

      const response = await fetch(`${orchestrator.API_URL}/admin/positions`, {
        headers: { Cookie: `session_id=${session.token}` },
      });
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toEqual(
        [first, second].map((record) => ({
          id: record.id,
          name: record.name,
          created_at: record.created_at.toISOString(),
          updated_at: record.updated_at.toISOString(),
        })),
      );
    });
  });
});
