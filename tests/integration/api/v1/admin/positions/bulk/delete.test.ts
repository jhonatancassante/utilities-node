import orchestrator from "@/tests/orchestrator.ts";
import position from "@/models/position.ts";
import type { PositionItem } from "@/lib/client/api.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("DELETE /api/v1/admin/positions/bulk", () => {
  describe("Usuário anônimo", () => {
    test("Excluindo cargos", async () => {
      const record = await position.create({ name: "Escriturário" });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/positions/bulk`,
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
          'Verifique se o seu usuário possui a feature "delete:position".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Excluindo cargos com apenas a feature de leitura", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:position",
      ]);
      const record = await position.create({ name: "Fiscal" });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/positions/bulk`,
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
          'Verifique se o seu usuário possui a feature "delete:position".',
        status_code: 403,
      });
    });

    test("Excluindo logicamente vários cargos", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "delete:position",
      ]);
      const first = await position.create({ name: "Analista" });
      const second = await position.create({ name: "Contador" });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/positions/bulk`,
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
            id: record.id,
            name: record.name,
            created_at: record.created_at.toISOString(),
            updated_at: expect.any(String),
          })),
        ),
      );
      expect(
        responseBody.every(
          (item: PositionItem) =>
            item.updated_at > second.updated_at.toISOString(),
        ),
      ).toBe(true);
      for (const record of [first, second]) {
        await expect(position.findOneById(record.id)).rejects.toThrow(
          "O cargo informado não foi encontrado.",
        );
      }
    });

    test("Com um dos IDs inexistente, sem excluir nada", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "delete:position",
      ]);
      const record = await position.create({ name: "Motorista" });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/positions/bulk`,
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
          "Um ou mais cargos selecionados não foram encontrados ou já foram excluídos.",
        action: "Atualize a listagem e confira os cargos selecionados.",
        status_code: 404,
      });
      expect((await position.findOneById(record.id)).id).toBe(record.id);
    });

    test.each([
      ["vazia", []],
      ["com ID que não é UUID", ["id-que-nao-e-uuid"]],
    ])("Com a seleção %s", async (situation, ids) => {
      const { session } = await orchestrator.createUserWithFeatures([
        "delete:position",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/positions/bulk`,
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
        action: "Revise a seleção de cargos e tente novamente.",
        status_code: 400,
      });
    });
  });
});
