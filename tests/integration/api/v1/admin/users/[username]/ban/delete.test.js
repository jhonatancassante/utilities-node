import orchestrator from "@/tests/orchestrator.js";
import {
  ACTIVE_USER_FEATURES,
  DEFAULT_ROLE_ID,
  ESSENTIAL_FEATURES,
} from "@/configs/features.js";
import user from "@/models/user.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

const defaultPassword = "Senha_" + "Padrao_" + "V@l1d@" + "_1234";

describe("DELETE /api/v1/admin/users/[username]/ban", () => {
  describe("Usuário anônimo", () => {
    test("Desbanindo outro usuário", async () => {
      const targetUser = await orchestrator.createUser();

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}/ban`,
        { method: "DELETE" },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "update:user:status".',
        status_code: 403,
      });
    });
  });

  describe("Usuário padrão", () => {
    test("Desbanindo outro usuário", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);
      const targetUser = await orchestrator.createUser();

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}/ban`,
        {
          method: "DELETE",
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "update:user:status".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Com apenas a feature de editar outros usuários", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:user:others",
        "read:user:others",
      ]);
      const targetUser = await orchestrator.createUser();
      await user.setBanStatus(targetUser.username, true);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}/ban`,
        {
          method: "DELETE",
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "update:user:status".',
        status_code: 403,
      });
      expect((await user.findOneById(targetUser.id)).banned_at).toEqual(
        expect.any(Date),
      );
    });

    test("Desbanindo outro usuário sem reativar as sessões anteriores", async () => {
      const { user: statusManager, session } =
        await orchestrator.createUserWithFeatures([
          "update:user:status",
          "read:audit",
        ]);
      const targetUser = await orchestrator.createUser({
        password: defaultPassword,
      });
      await orchestrator.activateUser(targetUser);
      const targetSession = await orchestrator.createSession(targetUser);
      await user.setBanStatus(targetUser.username, true, statusManager.id);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}/ban`,
        {
          method: "DELETE",
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        id: targetUser.id,
        username: targetUser.username,
        name: targetUser.name,
        email: targetUser.email,
        features: ACTIVE_USER_FEATURES,
        standalone_features: ESSENTIAL_FEATURES,
        role: {
          id: DEFAULT_ROLE_ID,
          name: "Usuário",
          features: ACTIVE_USER_FEATURES,
        },
        privileged_features: [],
        banned_at: null,
        timeout_until: null,
        created_at: targetUser.created_at.toISOString(),
        updated_at: responseBody.updated_at,
      });
      expect(
        responseBody.updated_at > targetUser.updated_at.toISOString(),
      ).toBe(true);
      expect((await user.findOneById(targetUser.id)).banned_at).toBeNull();

      const sessionResponse = await fetch(`${orchestrator.API_URL}/user`, {
        headers: { Cookie: `session_id=${targetSession.token}` },
      });
      expect(sessionResponse.status).toBe(401);

      const auditResponse = await fetch(
        `${orchestrator.API_URL}/admin/audit/banned?search=${targetUser.username}`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect((await auditResponse.json()).records).toMatchObject([
        { action: "unban", actor_user_id: statusManager.id },
        { action: "ban", actor_user_id: statusManager.id },
      ]);

      const loginResponse = await fetch(`${orchestrator.API_URL}/sessions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: targetUser.email,
          password: defaultPassword,
        }),
      });
      expect(loginResponse.status).toBe(202);
    });
  });
});
