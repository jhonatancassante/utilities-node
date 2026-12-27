import orchestrator from "@/tests/orchestrator.js";
import database from "@/infra/database.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/v1/admin/audit/migrations", () => {
  describe("Usuário anônimo", () => {
    test("Consultando o histórico", async () => {
      const response = await fetch(
        `${orchestrator.API_URL}/admin/audit/migrations`,
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action: 'Verifique se o seu usuário possui a feature "read:audit".',
        status_code: 403,
      });
    });
  });

  describe("Usuário padrão", () => {
    test("Consultando o histórico", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/audit/migrations`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action: 'Verifique se o seu usuário possui a feature "read:audit".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Consultando o histórico, da migration mais nova à mais antiga", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:audit",
      ]);
      const expectedMigrations = await database.query(
        `
          SELECT
            id,
            name,
            run_on AT TIME ZONE 'UTC' AS run_on
          FROM
            pgmigrations
          ORDER BY
            run_on DESC,
            id DESC
        ;`,
      );

      const response = await fetch(
        `${orchestrator.API_URL}/admin/audit/migrations`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(200);
      expect(response.headers.get("Cache-Control")).toBe("no-store");

      const responseBody = await response.json();

      expect(responseBody.length).toBeGreaterThan(0);
      expect(responseBody).toEqual(
        expectedMigrations.rows.map((migration) => ({
          id: migration.id,
          name: migration.name,
          run_on: migration.run_on.toISOString(),
        })),
      );
    });
  });
});
