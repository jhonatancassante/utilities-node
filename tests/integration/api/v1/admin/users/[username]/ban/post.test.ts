import { setTimeout } from "node:timers/promises";

import orchestrator from "@/tests/orchestrator.ts";
import database from "@/infra/database.ts";
import {
  ADMIN_ROLE_ID,
  DEFAULT_ROLE_ID,
  ACTIVE_USER_FEATURES,
  ESSENTIAL_FEATURES,
} from "@/configs/features.ts";
import user from "@/models/user.ts";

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
        await orchestrator.createUserWithFeatures(
          ["update:user:status", "read:user:others", "read:audit"],
          { level: 10 },
        );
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
          level: 1,
          can_edit_same_level: false,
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
        (await user.findOneById(targetUser.id)).banned_at!.toISOString(),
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
      const { session } = await orchestrator.createUserWithFeatures(
        ["update:user:status"],
        { level: 10 },
      );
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
      const { session } = await orchestrator.createUserWithFeatures(
        ["update:user:status", "read:audit"],
        { level: 10 },
      );
      const targetUser = await orchestrator.createUser();
      const { banned_at } = await orchestrator.banUser(targetUser);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}/ban`,
        {
          method: "POST",
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody.banned_at).toBe(banned_at!.toISOString());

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

    test.each([
      ["igual", { level: 10 }],
      [
        "igual, mesmo com a edição do mesmo nível liberada",
        { level: 10, can_edit_same_level: true },
      ],
      ["superior", { level: 9 }],
    ])(
      "Banindo uma conta de nível %s",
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

        const response = await fetch(
          `${orchestrator.API_URL}/admin/users/${targetUser.username}/ban`,
          {
            method: "POST",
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
        expect((await user.findOneById(targetUser.id)).banned_at).toBeNull();
      },
    );

    test("Banindo outro Administrador geral", async () => {
      const { user: administrator, session } =
        await orchestrator.createUserWithFeatures([]);
      const { user: otherAdministrator } =
        await orchestrator.createUserWithFeatures([]);
      for (const account of [administrator, otherAdministrator]) {
        await orchestrator.giveRoleToUser(account, { id: ADMIN_ROLE_ID });
      }

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${otherAdministrator.username}/ban`,
        {
          method: "POST",
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(200);
      expect((await response.json()).banned_at).not.toBeNull();
    });

    test.each([
      ["banido", "banned_at", "NOW()"],
      ["suspenso", "timeout_until", "NOW() + interval '1 hour'"],
    ])(
      "Banindo outro usuário e sendo %s enquanto o pedido esperava",
      async (_situation, column, value) => {
        const { user: statusManager, session } =
          await orchestrator.createUserWithFeatures(["update:user:status"], {
            level: 10,
          });
        const targetUser = await orchestrator.createUser();
        let ban!: Promise<Response>;

        await database.transaction(async (client) => {
          await user.lockPermissionChanges(client);
          ban = fetch(
            `${orchestrator.API_URL}/admin/users/${targetUser.username}/ban`,
            {
              method: "POST",
              headers: { Cookie: `session_id=${session.token}` },
            },
          );
          // Tempo para o pedido chegar à trava, depois de já ter lido quem o fez.
          await setTimeout(500);
          await client.query({
            text: `
            UPDATE
              users
            SET
              ${column} = ${value}
            WHERE
              id = $1
          ;`,
            values: [statusManager.id],
          });
        });
        const response = await ban;
        expect(response!.status).toBe(403);

        expect(await response!.json()).toEqual({
          name: "ForbiddenError",
          message:
            "Sua conta está banida ou suspensa e não pode fazer alterações.",
          action: "Entre em contato com a administração do site.",
          status_code: 403,
        });
        expect((await user.findOneById(targetUser.id)).banned_at).toBeNull();
      },
    );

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
