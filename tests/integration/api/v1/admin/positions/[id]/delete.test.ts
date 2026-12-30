import orchestrator from "@/tests/orchestrator.ts";
import database from "@/infra/database.ts";
import position from "@/models/position.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("DELETE /api/v1/admin/positions/[id]", () => {
  describe("Usuário anônimo", () => {
    test("Excluindo um cargo", async () => {
      const record = await position.create({ name: "Escriturário" });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/positions/${record.id}`,
        { method: "DELETE" },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "delete:position".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Excluindo um cargo com apenas a feature de leitura", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:position",
      ]);
      const record = await position.create({ name: "Fiscal" });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/positions/${record.id}`,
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
          'Verifique se o seu usuário possui a feature "delete:position".',
        status_code: 403,
      });
    });

    test("Excluindo logicamente um cargo com apenas a feature de exclusão", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "delete:position",
      ]);
      const record = await position.create({ name: "Analista" });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/positions/${record.id}`,
        {
          method: "DELETE",
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        id: record.id,
        name: "Analista",
        created_at: record.created_at.toISOString(),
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
            positions
          WHERE
            id = $1
        ;`,
        values: [record.id],
      });
      expect(result.rows).toEqual([{ deleted_at: expect.any(Date) }]);
    });

    test("Com ID malformado", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "delete:position",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/positions/id-que-nao-e-uuid`,
        {
          method: "DELETE",
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(404);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "NotFoundError",
        message: "O cargo informado não foi encontrado.",
        action: "Atualize a lista e tente novamente.",
        status_code: 404,
      });
    });

    test("Com um cargo já excluído", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "delete:position",
      ]);
      const record = await position.create({ name: "Motorista" });
      await position.delete(record.id);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/positions/${record.id}`,
        {
          method: "DELETE",
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(404);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "NotFoundError",
        message: "O cargo informado não foi encontrado.",
        action: "Atualize a lista e tente novamente.",
        status_code: 404,
      });
    });
  });
});
