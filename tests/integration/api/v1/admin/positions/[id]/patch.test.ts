import orchestrator from "@/tests/orchestrator.ts";
import position from "@/models/position.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("PATCH /api/v1/admin/positions/[id]", () => {
  describe("Usuário anônimo", () => {
    test("Alterando um cargo", async () => {
      const record = await position.create({ name: "Escriturário" });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/positions/${record.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: "Cargo alterado" }),
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "update:position".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Alterando um cargo com apenas a feature de leitura", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:position",
      ]);
      const record = await position.create({ name: "Fiscal" });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/positions/${record.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ name: "Cargo alterado" }),
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "update:position".',
        status_code: 403,
      });
    });

    test("Alterando um cargo com apenas a feature de atualização", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:position",
      ]);
      const record = await position.create({ name: "Analista" });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/positions/${record.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ name: "Analista Administrativo" }),
        },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        id: record.id,
        name: "Analista Administrativo",
        created_at: record.created_at.toISOString(),
        updated_at: responseBody.updated_at,
      });
      expect(responseBody.updated_at > record.updated_at.toISOString()).toBe(
        true,
      );
      expect((await position.findOneById(record.id)).name).toBe(
        "Analista Administrativo",
      );
    });

    test("Mudando apenas as maiúsculas do próprio nome", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:position",
      ]);
      const record = await position.create({ name: "assessor jurídico" });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/positions/${record.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ name: "Assessor Jurídico" }),
        },
      );
      expect(response.status).toBe(200);
      expect((await position.findOneById(record.id)).name).toBe(
        "Assessor Jurídico",
      );
    });

    test("Com o nome de outro cargo", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:position",
      ]);
      await position.create({ name: "Tesoureiro" });
      const record = await position.create({ name: "Contador" });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/positions/${record.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ name: "TESOUREIRO" }),
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "Já existe um cargo cadastrado com este nome.",
        action: "Escolha outro nome para o cargo.",
        status_code: 400,
      });
    });

    test("Sem nenhum campo", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:position",
      ]);
      const record = await position.create({ name: "Motorista" });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/positions/${record.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({}),
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "Nenhum dado foi informado para atualização.",
        action: "Informe ao menos um campo que deseja alterar.",
        status_code: 400,
      });
    });

    test("Com ID malformado", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:position",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/positions/id-que-nao-e-uuid`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ name: "Novo nome" }),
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
