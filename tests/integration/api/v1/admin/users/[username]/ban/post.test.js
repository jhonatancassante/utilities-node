import orchestrator from "@/tests/orchestrator.js";
import database from "@/infra/database.js";
import {
  ADMIN_ROLE_ID,
  DEFAULT_ROLE_ID,
  ACTIVE_USER_FEATURES,
  ESSENTIAL_FEATURES,
} from "@/configs/features.js";
import user from "@/models/user.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

const defaultPassword = "Senha_" + "Padrao_" + "V@l1d@" + "_1234";

describe("POST /api/v1/admin/users/[username]/ban", () => {
  describe("Usuário anônimo", () => {
    test("Banindo outro usuário", async () => {
      const targetUser = await orchestrator.createUser();

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}/ban`,
        { method: "POST" },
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
    test("Banindo outro usuário", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);
      const targetUser = await orchestrator.createUser();

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}/ban`,
        {
          method: "POST",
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

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}/ban`,
        {
          method: "POST",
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
      expect((await user.findOneById(targetUser.id)).banned_at).toBeNull();
    });

    test("Banindo outro usuário, encerrando suas sessões e bloqueando o login", async () => {
      const { user: statusManager, session } =
        await orchestrator.createUserWithFeatures([
          "update:user:status",
          "read:user:others",
          "read:audit",
        ]);
      const targetUser = await orchestrator.createUser({
        password: defaultPassword,
      });
      await orchestrator.activateUser(targetUser);
      const targetSessions = [
        await orchestrator.createSession(targetUser),
        await orchestrator.createSession(targetUser),
      ];

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}/ban`,
        {
          method: "POST",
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
        banned_at: responseBody.banned_at,
        timeout_until: null,
        created_at: targetUser.created_at.toISOString(),
        updated_at: responseBody.updated_at,
      });
      expect(
        responseBody.updated_at > targetUser.updated_at.toISOString(),
      ).toBe(true);
      expect(
        (await user.findOneById(targetUser.id)).banned_at.toISOString(),
      ).toBe(responseBody.banned_at);

      for (const targetSession of targetSessions) {
        const sessionResponse = await fetch(`${orchestrator.API_URL}/user`, {
          headers: { Cookie: `session_id=${targetSession.token}` },
        });
        expect(sessionResponse.status).toBe(401);
      }

      const loginResponse = await fetch(`${orchestrator.API_URL}/sessions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: targetUser.email,
          password: defaultPassword,
        }),
      });
      expect(loginResponse.status).toBe(403);
      expect(await loginResponse.json()).toEqual({
        name: "BannedUserError",
        message: "Esta conta foi banida e não pode acessar o sistema.",
        action:
          "Entre em contato com a administração do sistema caso acredite que isso seja um engano.",
        status_code: 403,
      });

      const searchResponse = await fetch(
        `${orchestrator.API_URL}/admin/users?search=${targetUser.username}`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect((await searchResponse.json()).records).toMatchObject([
        { id: targetUser.id, banned_at: responseBody.banned_at },
      ]);

      const auditResponse = await fetch(
        `${orchestrator.API_URL}/admin/audit/banned?search=${targetUser.username}`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect((await auditResponse.json()).records).toMatchObject([
        {
          user_id: targetUser.id,
          action: "ban",
          actor_user_id: statusManager.id,
          is_currently_banned: true,
        },
      ]);
    });

    test("Impedindo um novo cadastro com o nome de usuário ou o e-mail da conta banida", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:user:status",
      ]);
      const targetUser = await orchestrator.createUser();
      // Um cadastro nunca ativado e vencido seria liberado se não fosse o banimento.
      await database.query({
        text: `
          INSERT INTO
            user_activation_tokens (user_id, expires_at)
          VALUES
            ($1, now() - interval '1 day')
        ;`,
        values: [targetUser.id],
      });

      const banResponse = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}/ban`,
        {
          method: "POST",
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(banResponse.status).toBe(200);

      const usernameResponse = await fetch(`${orchestrator.API_URL}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: targetUser.username.toUpperCase(),
          email: "outro.email@example.com",
          password: defaultPassword,
        }),
      });
      expect(usernameResponse.status).toBe(400);
      expect(await usernameResponse.json()).toEqual({
        name: "ValidationError",
        message: "O nome de usuário informado já está sendo utilizado.",
        action: "Utilize outro nome de usuário para realizar esta operação.",
        status_code: 400,
      });

      const emailResponse = await fetch(`${orchestrator.API_URL}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: "outro_usuario",
          email: targetUser.email.toUpperCase(),
          password: defaultPassword,
        }),
      });
      expect(emailResponse.status).toBe(400);
      expect(await emailResponse.json()).toEqual({
        name: "ValidationError",
        message: "O e-mail informado já está sendo utilizado.",
        action: "Utilize outro e-mail para realizar esta operação.",
        status_code: 400,
      });
    });

    test("Banindo uma conta já banida, sem registrar outro evento", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:user:status",
        "read:audit",
      ]);
      const targetUser = await orchestrator.createUser();
      const { banned_at } = await user.setBanStatus(targetUser.username, true);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}/ban`,
        {
          method: "POST",
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody.banned_at).toBe(banned_at.toISOString());

      const auditResponse = await fetch(
        `${orchestrator.API_URL}/admin/audit/banned?search=${targetUser.username}`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect((await auditResponse.json()).total).toBe(1);
    });

    test("Banindo a própria conta", async () => {
      const { user: statusManager, session } =
        await orchestrator.createUserWithFeatures(["update:user:status"]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${statusManager.username}/ban`,
        {
          method: "POST",
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Não é permitido banir a própria conta administrativa.",
        action: "Selecione outro usuário para realizar esta operação.",
        status_code: 403,
      });
      expect((await user.findOneById(statusManager.id)).banned_at).toBeNull();
    });

    test("Banindo o único Administrador geral", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:user:status",
      ]);
      const { user: lastAdministrator } =
        await orchestrator.createUserWithFeatures([]);
      await orchestrator.giveRoleToUser(lastAdministrator, {
        id: ADMIN_ROLE_ID,
      });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${lastAdministrator.username}/ban`,
        {
          method: "POST",
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(409);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ConflictError",
        message:
          "Esta operação não pode ser realizada porque o usuário é o último Administrador geral.",
        action:
          "Dê o perfil de acesso Administrador geral a outra conta antes de tentar novamente.",
        status_code: 409,
      });
      expect(
        (await user.findOneById(lastAdministrator.id)).banned_at,
      ).toBeNull();
    });

    test("Com nome de usuário inexistente", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:user:status",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/UsuarioInexistente/ban`,
        {
          method: "POST",
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(404);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "NotFoundError",
        message: "O nome de usuário informado não foi encontrado no sistema.",
        action:
          "Verifique se digitou o nome de usuário corretamente e tente novamente.",
        status_code: 404,
      });
    });
  });
});
