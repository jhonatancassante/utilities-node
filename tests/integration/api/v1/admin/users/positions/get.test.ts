import orchestrator from "@/tests/orchestrator.ts";
import position from "@/models/position.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/v1/admin/users/positions", () => {
  describe("Usuário anônimo", () => {
    test("Consultando os cargos disponíveis", async () => {
      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/positions`,
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "update:user:others".',
        status_code: 403,
      });
    });
  });

  describe("Usuário padrão", () => {
    test("Consultando os cargos disponíveis", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/positions`,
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
          'Verifique se o seu usuário possui a feature "update:user:others".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Consultando somente os nomes dos cargos ativos", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:user:others",
      ]);
      await position.create({ name: "Escriturário" });
      const deleted = await position.create({ name: "Cargo excluído" });
      await position.delete(deleted.id);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/positions`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual([{ name: "Escriturário" }]);
    });
  });
});
