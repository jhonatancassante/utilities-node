import orchestrator from "@/tests/orchestrator.js";
import assessedValue from "@/models/assessed-value.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("PATCH /api/v1/admin/assessed-values/[id]", () => {
  describe("Usuário anônimo", () => {
    test("Alterando um registro", async () => {
      const record = await assessedValue.create({ year: 2020 });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/assessed-values/${record.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sector_1: 200 }),
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "update:assessed_value".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Alterando um registro com apenas a feature de leitura", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:assessed_value",
      ]);
      const record = await assessedValue.create({ year: 2021 });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/assessed-values/${record.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ sector_1: 200 }),
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "update:assessed_value".',
        status_code: 403,
      });
    });

    test("Alterando um registro e limpando um campo opcional", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:assessed_value",
      ]);
      const record = await assessedValue.create({
        year: 2028,
        decree: "98765",
        sector_1: 100,
        sector_2: 50,
      });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/assessed-values/${record.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ year: 2029, decree: null, sector_1: 250.25 }),
        },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        // O registro como sai no JSON, sem o campo interno `deleted_at`.
        ...JSON.parse(JSON.stringify({ ...record, deleted_at: undefined })),
        year: 2029,
        decree: null,
        sector_1: "250.25",
        updated_at: responseBody.updated_at,
      });
      expect(responseBody.updated_at > record.updated_at.toISOString()).toBe(
        true,
      );

      const stored = await assessedValue.findOneById(record.id);
      expect(stored).toMatchObject({
        year: 2029,
        decree: null,
        sector_1: "250.25",
        sector_2: "50.00",
      });
    });

    test("Com o exercício de outro registro", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:assessed_value",
      ]);
      await assessedValue.create({ year: 2022 });
      const record = await assessedValue.create({ year: 2023 });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/assessed-values/${record.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ year: 2022 }),
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "Já existem valores venais cadastrados para este exercício.",
        action: "Edite o registro existente ou informe outro exercício.",
        status_code: 400,
      });
    });

    test("Sem nenhum campo", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:assessed_value",
      ]);
      const record = await assessedValue.create({ year: 2024 });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/assessed-values/${record.id}`,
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

    test("Com ID inexistente", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:assessed_value",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/assessed-values/99999999-9999-4999-8999-999999999999`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ sector_1: 200 }),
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
