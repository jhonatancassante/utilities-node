import { version as uuidVersion } from "uuid";

import orchestrator from "@/tests/orchestrator.js";
import database from "@/infra/database.js";
import { NUMERIC_FIELDS } from "@/lib/shared/assessed-value-fields.js";
import assessedValue from "@/models/assessed-value.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

beforeEach(async () => {
  await database.query(`
    DELETE FROM
      assessed_values
  ;`);
});

describe("POST /api/v1/admin/assessed-values/bulk", () => {
  describe("Usuário anônimo", () => {
    test("Importando valores venais", async () => {
      const response = await fetch(
        `${orchestrator.API_URL}/admin/assessed-values/bulk`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ records: [{ year: 2026 }] }),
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
    test("Importando valores venais com apenas a feature de leitura", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:assessed_value",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/assessed-values/bulk`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ records: [{ year: 2026 }] }),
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

    test("Importando vários exercícios", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:assessed_value",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/assessed-values/bulk`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({
            records: [
              { year: 2025, sector_1: 10.5 },
              { year: 2026, sector_1: 20 },
            ],
          }),
        },
      );
      expect(response.status).toBe(201);

      const responseBody = await response.json();

      expect(responseBody).toEqual(
        [
          { year: 2025, sector_1: "10.50" },
          { year: 2026, sector_1: "20.00" },
        ].map((expected, index) => ({
          ...Object.fromEntries(NUMERIC_FIELDS.map((field) => [field, null])),
          id: responseBody[index].id,
          decree: null,
          created_at: responseBody[index].created_at,
          updated_at: responseBody[index].updated_at,
          ...expected,
        })),
      );
      for (const item of responseBody) {
        expect(uuidVersion(item.id)).toBe(4);
        expect(Date.parse(item.created_at)).not.toBeNaN();
        expect(Date.parse(item.updated_at)).not.toBeNaN();
      }
      expect((await assessedValue.findAll()).map((item) => item.year)).toEqual([
        2026, 2025,
      ]);
    });

    test("Com um exercício já cadastrado, sem importar nada", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:assessed_value",
      ]);
      const existing = await assessedValue.create({ year: 2026 });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/assessed-values/bulk`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ records: [{ year: 2025 }, { year: 2026 }] }),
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
      expect((await assessedValue.findAll()).map((item) => item.id)).toEqual([
        existing.id,
      ]);
    });

    test("Sem nenhum registro", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:assessed_value",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/assessed-values/bulk`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ records: [] }),
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "A importação deve conter entre 1 e 500 registros.",
        action: "Revise o arquivo CSV e tente importar novamente.",
        status_code: 400,
      });
    });
  });
});
