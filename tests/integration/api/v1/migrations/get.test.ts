import database from "@/infra/database.ts";
import orchestrator from "@/tests/orchestrator.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/v1/migrations", () => {
  describe("Usuário anônimo", () => {
    test("Visualizando as migrações pendentes", async () => {
      const response = await fetch(`${orchestrator.API_URL}/migrations`);
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action: 'Verifique se o seu usuário possui a feature "read:migration".',
        status_code: 403,
      });
    });
  });

  describe("Usuário padrão", () => {
    test("Visualizando as migrações pendentes", async () => {
      const createdUser = await orchestrator.createUser();
      await orchestrator.activateUser(createdUser);
      const createdUserSessionObject =
        await orchestrator.createSession(createdUser);

      const response = await fetch(`${orchestrator.API_URL}/migrations`, {
        headers: {
          Cookie: `session_id=${createdUserSessionObject.token}`,
        },
      });
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action: 'Verifique se o seu usuário possui a feature "read:migration".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Sem migrações pendentes", async () => {
      const createdUser = await orchestrator.createUser();
      await orchestrator.activateUser(createdUser);
      const sessionObject = await orchestrator.createSession(createdUser);
      await orchestrator.addFeaturesToUser(createdUser, ["read:migration"]);

      const response = await fetch(`${orchestrator.API_URL}/migrations`, {
        headers: {
          Cookie: `session_id=${sessionObject.token}`,
        },
      });
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toEqual([]);
    });

    test("Com duas consultas ao mesmo tempo", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:migration",
      ]);

      const responses = await Promise.all(
        [1, 2].map(() =>
          fetch(`${orchestrator.API_URL}/migrations`, {
            headers: { Cookie: `session_id=${session.token}` },
          }),
        ),
      );

      expect(responses.map(({ status }) => status)).toEqual([200, 200]);
    });

    test("Com uma migração pendente", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:migration",
      ]);
      const removed = await database.query(
        `
          DELETE FROM
            pgmigrations
          WHERE
            id = (
              SELECT
                MAX(id)
              FROM
                pgmigrations
            )
          RETURNING
            name
        ;`,
      );
      const { name } = removed.rows[0]!;

      const response = await fetch(`${orchestrator.API_URL}/migrations`, {
        headers: { Cookie: `session_id=${session.token}` },
      });
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual([
        {
          path: expect.stringContaining(name),
          name,
          timestamp: expect.any(Number),
        },
      ]);
    });
  });
});
