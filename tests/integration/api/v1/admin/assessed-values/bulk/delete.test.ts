import orchestrator from "@/tests/orchestrator.ts";
import assessedValue from "@/models/assessed-value.ts";
import type { AssessedValueItem } from "@/lib/client/api.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("DELETE /api/v1/admin/assessed-values/bulk", () => {
  describe("Usuário anônimo", () => {
    test("Excluindo registros", async () => {
      const record = await assessedValue.create({ year: 2030 });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/assessed-values/bulk`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ids: [record.id] }),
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
  });

  describe("Usuário privilegiado", () => {
    test("Excluindo registros com apenas a feature de leitura", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:assessed_value",
      ]);
      const record = await assessedValue.create({ year: 2031 });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/assessed-values/bulk`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ ids: [record.id] }),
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

    test("Excluindo logicamente vários registros de uma vez", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "delete:assessed_value",
      ]);
      const first = await assessedValue.create({ year: 2032 });
      const second = await assessedValue.create({ year: 2033 });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/assessed-values/bulk`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ ids: [first.id, second.id] }),
        },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toHaveLength(2);
      expect(responseBody).toEqual(
        expect.arrayContaining(
          [first, second].map((record) => ({
            // O registro como sai no JSON, sem o campo interno `deleted_at`.
            ...JSON.parse(JSON.stringify({ ...record, deleted_at: undefined })),
            updated_at: expect.any(String),
          })),
        ),
      );
      expect(
        responseBody.every(
          (item: AssessedValueItem) =>
            item.updated_at > second.updated_at.toISOString(),
        ),
      ).toBe(true);
      for (const record of [first, second]) {
        await expect(assessedValue.findOneById(record.id)).rejects.toThrow(
          "O registro de valores venais informado não foi encontrado.",
        );
      }
    });

    test("Com um dos IDs inexistente, sem excluir nada", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "delete:assessed_value",
      ]);
      const record = await assessedValue.create({ year: 2034 });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/assessed-values/bulk`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({
            ids: [record.id, "99999999-9999-4999-8999-999999999999"],
          }),
        },
      );
      expect(response.status).toBe(404);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "NotFoundError",
        message:
          "Um ou mais registros selecionados não foram encontrados ou já foram excluídos.",
        action: "Atualize a listagem e confira os registros selecionados.",
        status_code: 404,
      });
      expect((await assessedValue.findOneById(record.id)).id).toBe(record.id);
    });

    test.each([
      ["vazia", []],
      ["com ID que não é UUID", ["id-que-nao-e-uuid"]],
    ])("Com a seleção %s", async (situation, ids) => {
      const { session } = await orchestrator.createUserWithFeatures([
        "delete:assessed_value",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/assessed-values/bulk`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ ids }),
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "A exclusão em lote deve conter entre 1 e 500 IDs únicos.",
        action:
          "Revise a seleção de registros de valores venais e tente novamente.",
        status_code: 400,
      });
    });
  });
});
