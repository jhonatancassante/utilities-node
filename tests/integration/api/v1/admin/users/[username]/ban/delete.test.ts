import orchestrator from "@/tests/orchestrator.ts";
import {
  ACTIVE_USER_FEATURES,
  DEFAULT_ROLE_ID,
  ESSENTIAL_FEATURES,
} from "@/configs/features.ts";
import user from "@/models/user.ts";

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
      await orchestrator.banUser(targetUser);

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
        await orchestrator.createUserWithFeatures(
          ["update:user:status", "read:audit"],
          { level: 10 },
        );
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
          level: 1,
          can_edit_same_level: false,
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

    test.each([
      ["igual", { level: 10 }],
      [
        "igual, mesmo com a edição do mesmo nível liberada",
        { level: 10, can_edit_same_level: true },
      ],
      ["superior", { level: 9 }],
    ])(
      "Desbanindo uma conta de nível %s",
      async (
        _situation,
        actorRole: { level: number; can_edit_same_level?: boolean },
      ) => {
        const { session } = await orchestrator.createUserWithFeatures(
          ["update:user:status"],
          actorRole,
        );
        const { user: targetUser } = await orchestrator.createUserWithFeatures(
          [],
          { level: 10 },
        );
        await orchestrator.banUser(targetUser);

        const response = await fetch(
          `${orchestrator.API_URL}/admin/users/${targetUser.username}/ban`,
          {
            method: "DELETE",
            headers: { Cookie: `session_id=${session.token}` },
          },
        );
        expect(response.status).toBe(403);

        expect(await response.json()).toEqual({
          name: "ForbiddenError",
          message: actorRole.can_edit_same_level
            ? "Em contas do mesmo nível, você só pode alterar o nome, o nome de usuário, a foto e a senha."
            : "Você não pode alterar uma conta com perfil de acesso de nível igual ou superior ao seu.",
          action:
            "Peça a alteração a alguém com um perfil de acesso de nível maior.",
          status_code: 403,
        });
        expect((await user.findOneById(targetUser.id)).banned_at).toEqual(
          expect.any(Date),
        );
      },
    );
  });
});
