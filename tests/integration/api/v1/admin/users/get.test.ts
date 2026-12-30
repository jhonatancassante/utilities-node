import orchestrator from "@/tests/orchestrator.ts";
import database from "@/infra/database.ts";
import user from "@/models/user.ts";
import type { UserRow } from "@/models/user.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/v1/admin/users", () => {
  describe("Usuário anônimo", () => {
    test("Listando os usuários", async () => {
      const response = await fetch(`${orchestrator.API_URL}/admin/users`);
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "read:user:others".',
        status_code: 403,
      });
    });
  });

  describe("Usuário padrão", () => {
    test("Pesquisando usuários", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users?search=usuario`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "read:user:others".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Pesquisando pelo nome de usuário, com saída filtrada", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:user:others",
      ]);
      const targetUser = await orchestrator.createUser({
        username: "adminSearchUsername",
        email: "admin-search@example.com",
      });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users?search=adminSearchUser`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        total: 1,
        page: 1,
        records: [
          {
            id: targetUser.id,
            username: "adminSearchUsername",
            name: "adminSearchUsername",
            email: "admin-search@example.com",
            features: targetUser.features,
            standalone_features: targetUser.features,
            role: null,
            privileged_features: [],
            banned_at: null,
            timeout_until: null,
            created_at: targetUser.created_at.toISOString(),
            updated_at: targetUser.updated_at.toISOString(),
          },
        ],
      });
    });

    test("Pesquisando pelo e-mail, sem diferenciar maiúsculas", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:user:others",
      ]);
      const targetUser = await orchestrator.createUser({
        email: "find-this-email@example.com",
      });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users?search=FIND-THIS-EMAIL`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(200);

      const { records } = await response.json();

      expect(records.map((item: UserRow) => item.id)).toEqual([targetUser.id]);
    });

    test("Pesquisando uma conta com feature privilegiada", async () => {
      const { session, user: administrator } =
        await orchestrator.createUserWithFeatures(["read:user:others"]);
      await database.query(
        `
          UPDATE
            features
          SET
            is_privileged = TRUE
          WHERE
            name = 'read:user:others'
        ;`,
      );

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users?search=${encodeURIComponent(administrator.email)}`,
        { headers: { Cookie: `session_id=${session.token}` } },
      );
      expect(response.status).toBe(200);
      expect((await response.json()).records[0].privileged_features).toEqual([
        "read:user:others",
      ]);
    });

    test("Pesquisando pelo nome", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:user:others",
      ]);
      const targetUser = await orchestrator.createUser();
      await user.update(
        targetUser.username,
        { name: "Zefirina Quaresmeira" },
        { actorUserId: targetUser.id },
      );

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users?search=quaresmeira`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(200);

      const { records } = await response.json();

      expect(records.map((item: UserRow) => item.id)).toEqual([targetUser.id]);
    });

    test("Pesquisando a própria conta", async () => {
      const { user: privilegedUser, session } =
        await orchestrator.createUserWithFeatures(["read:user:others"]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users?search=${privilegedUser.username}`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(200);

      const { records } = await response.json();

      expect(records.map((item: UserRow) => item.id)).toEqual([
        privilegedUser.id,
      ]);
    });

    test("Listando todos os usuários em ordem alfabética, sem pesquisa", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:user:others",
      ]);
      for (let index = 1; index <= 11; index++) {
        await orchestrator.createUser({ username: `listAllUser${index}` });
      }
      const expectedTotal = (
        await database.query(`
          SELECT
            COUNT(*)::int AS total
          FROM
            users
        ;`)
      ).rows[0]!.total;

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users?page_size=500`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(200);

      const { records, ...page } = await response.json();

      expect(page).toEqual({ total: expectedTotal, page: 1 });
      expect(records).toHaveLength(expectedTotal);
      const usernames = records.map((item: UserRow) => item.username);
      expect(usernames).toEqual(
        [...usernames].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)),
      );
    });
  });
});
