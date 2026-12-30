import orchestrator from "@/tests/orchestrator.ts";
import database from "@/infra/database.ts";
import user from "@/models/user.ts";
import type { UserRow } from "@/models/user.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

beforeEach(async () => {
  await database.query(`
    DELETE FROM
      user_ban_events
  ;`);
});

describe("GET /api/v1/admin/audit/banned", () => {
  describe("Usuário anônimo", () => {
    test("Consultando a auditoria", async () => {
      const response = await fetch(
        `${orchestrator.API_URL}/admin/audit/banned`,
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

    test("Com uma sessão inválida, que tem o cookie apagado", async () => {
      const invalidToken = "token-" + "de-sessao-" + "inexistente";

      const response = await fetch(
        `${orchestrator.API_URL}/admin/audit/banned`,
        {
          headers: { Cookie: `session_id=${invalidToken}` },
        },
      );
      expect(response.status).toBe(401);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "UnauthorizedError",
        message: "Usuário não possui sessão ativa.",
        action: "Verifique se este usuário está logado e tente novamente.",
        status_code: 401,
      });
      expect(orchestrator.getSessionCookieObject(response)).toMatchObject({
        value: "invalid",
        maxAge: -1,
      });
    });
  });

  describe("Usuário padrão", () => {
    test("Consultando a auditoria", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/audit/banned`,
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
    test("Consultando os eventos, inclusive de contas que não existem mais", async () => {
      const { user: auditor, session } =
        await orchestrator.createUserWithFeatures(["read:audit"], {
          level: 10,
        });
      const retainedUser = await orchestrator.createUser();
      const deletedUser = await orchestrator.createUser();
      await user.setBanStatus(retainedUser.username, true, auditor.id);
      await user.setBanStatus(deletedUser.username, true, auditor.id);
      await database.query({
        text: `
          DELETE FROM
            users
          WHERE
            id = $1
        ;`,
        values: [deletedUser.id],
      });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/audit/banned`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(200);
      expect(response.headers.get("Cache-Control")).toBe("no-store");

      const responseBody = await response.json();
      const createExpectedEvent = (targetUser: UserRow) => ({
        id: expect.any(String),
        user_id: targetUser.id,
        actor_user_id: auditor.id,
        action: "ban",
        username: targetUser.username,
        email: targetUser.email,
        account_created_at: targetUser.created_at.toISOString(),
        actor_username: auditor.username,
        actor_email: auditor.email,
        created_at: expect.any(String),
      });

      expect(responseBody).toEqual({
        total: 2,
        page: 1,
        summary: { bans: 2, unbans: 0, currently_banned: 1 },
        records: [
          {
            ...createExpectedEvent(deletedUser),
            user_id: null,
            is_currently_banned: false,
            current_banned_at: null,
          },
          {
            ...createExpectedEvent(retainedUser),
            is_currently_banned: true,
            current_banned_at: expect.any(String),
          },
        ],
      });
    });

    test("Filtrando os desbanimentos e pesquisando pelo nome de usuário", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:audit",
      ]);
      const targetUser = await orchestrator.createUser();
      const otherUser = await orchestrator.createUser();
      const { user: administrator } = await orchestrator.createAdministrator();
      for (const { username } of [targetUser, otherUser]) {
        await user.setBanStatus(username, true, administrator.id);
        await user.setBanStatus(username, false, administrator.id);
      }

      const response = await fetch(
        `${orchestrator.API_URL}/admin/audit/banned?action=unban&search=${targetUser.username}`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toMatchObject({
        total: 1,
        // O resumo é sempre de todo o histórico.
        summary: { bans: 2, unbans: 2, currently_banned: 0 },
        records: [{ user_id: targetUser.id, action: "unban" }],
      });
    });
  });
});
