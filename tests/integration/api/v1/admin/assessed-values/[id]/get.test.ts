import orchestrator from "@/tests/orchestrator.js";
import assessedValue from "@/models/assessed-value.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/v1/admin/assessed-values/[id]", () => {
  describe("Usuário anônimo", () => {
    test("Consultando um registro", async () => {
      const record = await assessedValue.create({ year: 2026 });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/assessed-values/${record.id}`,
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
    test("Consultando um registro", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);
      const record = await assessedValue.create({ year: 2027 });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/assessed-values/${record.id}`,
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
    test("Consultando um registro com saída filtrada", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:assessed_value",
      ]);
      const record = await assessedValue.create({
        year: 2028,
        decree: "98765",
        sector_1: 100,
      });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/assessed-values/${record.id}`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        // O registro como sai no JSON, sem o campo interno `deleted_at`.
        ...JSON.parse(JSON.stringify({ ...record, deleted_at: undefined })),
        year: 2028,
        decree: "98765",
        sector_1: "100.00",
      });
    });

    test("Com ID inexistente", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:assessed_value",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/assessed-values/99999999-9999-4999-8999-999999999999`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(404);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "NotFoundError",
        message: "O registro de valores venais informado não foi encontrado.",
        action: "Verifique o ID e tente novamente.",
        status_code: 404,
      });
    });

    test("Com ID malformado", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:assessed_value",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/assessed-values/id-que-nao-e-uuid`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(404);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "NotFoundError",
        message: "O registro de valores venais informado não foi encontrado.",
        action: "Verifique o ID e tente novamente.",
        status_code: 404,
      });
    });
  });
});
