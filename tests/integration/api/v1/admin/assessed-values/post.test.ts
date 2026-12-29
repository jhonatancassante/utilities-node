import { version as uuidVersion } from "uuid";

import orchestrator from "@/tests/orchestrator.ts";
import { NUMERIC_FIELDS } from "@/lib/shared/assessed-value-fields.ts";
import assessedValue from "@/models/assessed-value.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("POST /api/v1/admin/assessed-values", () => {
  const input = {
    year: 2027,
    decree: "67890",
    sector_1: 150.75,
    residential_regular: 230.5,
  };

  describe("Usuário anônimo", () => {
    test("Cadastrando valores venais", async () => {
      const response = await fetch(
        `${orchestrator.API_URL}/admin/assessed-values`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "create:assessed_value".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Cadastrando valores venais com apenas a feature de leitura", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:assessed_value",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/assessed-values`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify(input),
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "create:assessed_value".',
        status_code: 403,
      });
    });

    test("Cadastrando valores venais e filtrando a resposta", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:assessed_value",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/assessed-values`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify(input),
        },
      );
      expect(response.status).toBe(201);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        ...Object.fromEntries(NUMERIC_FIELDS.map((field) => [field, null])),
        id: responseBody.id,
        year: 2027,
        decree: "67890",
        sector_1: "150.75",
        residential_regular: "230.50",
        created_at: responseBody.created_at,
        updated_at: responseBody.updated_at,
      });
      expect(uuidVersion(responseBody.id)).toBe(4);
      expect(Date.parse(responseBody.created_at)).not.toBeNaN();
      expect(Date.parse(responseBody.updated_at)).not.toBeNaN();

      const stored = await assessedValue.findOneById(responseBody.id);
      expect(stored.year).toBe(2027);
      expect(stored.sector_1).toBe("150.75");
    });

    test("Com um exercício já cadastrado", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:assessed_value",
      ]);
      await assessedValue.create({ year: 1999 });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/assessed-values`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ year: 1999 }),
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

    test("Sem o ano", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:assessed_value",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/assessed-values`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ decree: "67890" }),
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "Os campos obrigatórios não foram informados: year.",
        action: "Informe o ano de referência dos valores venais.",
        status_code: 400,
      });
    });

    test("Com o ano enviado como texto", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:assessed_value",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/assessed-values`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ ...input, year: "2027" }),
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "O campo year deve ser um número inteiro entre 1 e 9999.",
        action: "Revise o número informado.",
        status_code: 400,
      });
    });

    test("Com valor negativo", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:assessed_value",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/assessed-values`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ ...input, sector_1: -1 }),
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message:
          "O campo sector_1 deve ser um número com até duas casas decimais entre 0 e 9999999999.99.",
        action: "Revise o número informado.",
        status_code: 400,
      });
    });
  });
});
