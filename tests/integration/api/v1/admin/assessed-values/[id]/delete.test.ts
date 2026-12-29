import orchestrator from "@/tests/orchestrator.js";
import database from "@/infra/database.js";
import assessedValue from "@/models/assessed-value.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("DELETE /api/v1/admin/assessed-values/[id]", () => {
  describe("Usuário anônimo", () => {
    test("Excluindo um registro", async () => {
      const record = await assessedValue.create({ year: 2026 });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/assessed-values/${record.id}`,
        { method: "DELETE" },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "delete:assessed_value".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Excluindo um registro com apenas a feature de leitura", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:assessed_value",
      ]);
      const record = await assessedValue.create({ year: 2027 });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/assessed-values/${record.id}`,
        {
          method: "DELETE",
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "delete:assessed_value".',
        status_code: 403,
      });
    });

    test("Excluindo logicamente um registro, sem remover a linha do banco", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "delete:assessed_value",
      ]);
      const record = await assessedValue.create({ year: 2028 });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/assessed-values/${record.id}`,
        {
          method: "DELETE",
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        // O registro como sai no JSON, sem o campo interno `deleted_at`.
        ...JSON.parse(JSON.stringify({ ...record, deleted_at: undefined })),
        updated_at: responseBody.updated_at,
      });
      expect(responseBody.updated_at > record.updated_at.toISOString()).toBe(
        true,
      );

      const result = await database.query({
        text: `
          SELECT
            deleted_at
          FROM
            assessed_values
          WHERE
            id = $1
        ;`,
        values: [record.id],
      });
      expect(result.rows).toEqual([{ deleted_at: expect.any(Date) }]);
    });

    test("Com ID malformado", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "delete:assessed_value",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/assessed-values/id-que-nao-e-uuid`,
        {
          method: "DELETE",
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(404);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "NotFoundError",
        message: "O registro de valores venais informado não foi encontrado.",
        action: "Atualize a lista e tente novamente.",
        status_code: 404,
      });
    });
  });
});
