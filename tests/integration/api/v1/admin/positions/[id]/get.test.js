import orchestrator from "@/tests/orchestrator.js";
import position from "@/models/position.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/v1/admin/positions/[id]", () => {
  describe("Usuário anônimo", () => {
    test("Consultando um cargo", async () => {
      const record = await position.create({ name: "Escriturário" });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/positions/${record.id}`,
      );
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
    test("Consultando um cargo", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);
      const record = await position.create({ name: "Fiscal" });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/positions/${record.id}`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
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
    test("Consultando um cargo com saída filtrada", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:position",
      ]);
      const record = await position.create({ name: "Analista" });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/positions/${record.id}`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        id: record.id,
        name: "Analista",
        created_at: record.created_at.toISOString(),
        updated_at: record.updated_at.toISOString(),
      });
    });

    test("Com ID inexistente", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:position",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/positions/99999999-9999-4999-8999-999999999999`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(404);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "NotFoundError",
        message: "O cargo informado não foi encontrado.",
        action: "Verifique o ID e tente novamente.",
        status_code: 404,
      });
    });

    test("Com ID malformado", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:position",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/positions/id-que-nao-e-uuid`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(404);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "NotFoundError",
        message: "O cargo informado não foi encontrado.",
        action: "Verifique o ID e tente novamente.",
        status_code: 404,
      });
    });
  });
});
