import { version as uuidVersion } from "uuid";

import orchestrator from "@/tests/orchestrator.ts";
import database from "@/infra/database.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("POST /api/v1/admin/real-estate-properties/bulk/imports", () => {
  describe("Usuário anônimo", () => {
    test("Iniciando uma importação", async () => {
      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties/bulk/imports`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ totalRecords: 2, totalChunks: 1 }),
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "create:real_estate_property".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Iniciando uma importação com apenas a feature de leitura", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:real_estate_property",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties/bulk/imports`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ totalRecords: 2, totalChunks: 1 }),
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "create:real_estate_property".',
        status_code: 403,
      });
    });

    test("Iniciando uma importação e apagando as vencidas", async () => {
      const { user, session } = await orchestrator.createUserWithFeatures([
        "create:real_estate_property",
      ]);
      await database.query({
        text: `
          INSERT INTO
            real_estate_property_imports (user_id, total_records, total_chunks, expires_at)
          VALUES
            ($1, 1, 1, now() - interval '1 minute')
        ;`,
        values: [user.id],
      });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties/bulk/imports`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ totalRecords: 501, totalChunks: 2 }),
        },
      );
      expect(response.status).toBe(201);

      const responseBody = await response.json();

      expect(responseBody).toEqual({ id: responseBody.id });
      expect(uuidVersion(responseBody.id)).toBe(4);

      const imports = await database.query(
        `
          SELECT
            id,
            user_id,
            total_records,
            total_chunks,
            status
          FROM
            real_estate_property_imports
        ;`,
      );
      expect(imports.rows).toEqual([
        {
          id: responseBody.id,
          user_id: user.id,
          total_records: 501,
          total_chunks: 2,
          status: "receiving",
        },
      ]);
    });

    test.each([
      ["sem os totais", {}],
      ["com zero registros", { totalRecords: 0, totalChunks: 1 }],
      [
        "com mais de 100.000 registros",
        { totalRecords: 100001, totalChunks: 1 },
      ],
      ["com mais de 1.000 lotes", { totalRecords: 5000, totalChunks: 1001 }],
      ["com mais lotes do que registros", { totalRecords: 1, totalChunks: 2 }],
    ])("Iniciando uma importação %s", async (situation, body) => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:real_estate_property",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties/bulk/imports`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify(body),
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "Os dados da sessão de importação são inválidos.",
        action: "Reinicie a importação e confira a quantidade de registros.",
        status_code: 400,
      });
    });
  });
});
