import orchestrator from "@/tests/orchestrator.ts";
import database from "@/infra/database.ts";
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
const timeoutUntil = "2099-01-01T01:00:00.908Z";

describe("POST /api/v1/admin/users/[username]/timeout", () => {
  describe("Usuário anônimo", () => {
    test("Suspendendo outro usuário", async () => {
      const targetUser = await orchestrator.createUser();

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}/timeout`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ timeout_until: timeoutUntil }),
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

  describe("Usuário padrão", () => {
    test("Suspendendo outro usuário", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);
      const targetUser = await orchestrator.createUser();

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}/timeout`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ timeout_until: timeoutUntil }),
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

    test("Entrando de novo depois que o prazo da suspensão terminou", async () => {
      const targetUser = await orchestrator.createUser({
        password: defaultPassword,
      });
      await orchestrator.activateUser(targetUser);
      await database.query({
        text: `
          UPDATE
            users
          SET
            timeout_until = '2020-01-01T00:00:00.000Z'
          WHERE
            id = $1
        ;`,
        values: [targetUser.id],
      });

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

  describe("Usuário privilegiado", () => {
    test("Com apenas a feature de editar outros usuários", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:user:others",
        "read:user:others",
      ]);
      const targetUser = await orchestrator.createUser();

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}/timeout`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ timeout_until: timeoutUntil }),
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
      expect((await user.findOneById(targetUser.id)).timeout_until).toBeNull();
    });

    test("Suspendendo outro usuário, encerrando suas sessões e bloqueando o login", async () => {
      const { session } = await orchestrator.createUserWithFeatures(
        ["update:user:status"],
        { level: 10 },
      );
      const targetUser = await orchestrator.createUser({
        password: defaultPassword,
      });
      await orchestrator.activateUser(targetUser);
      const targetSession = await orchestrator.createSession(targetUser);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}/timeout`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ timeout_until: timeoutUntil }),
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
        timeout_until: timeoutUntil,
        created_at: targetUser.created_at.toISOString(),
        updated_at: responseBody.updated_at,
      });
      expect(
        responseBody.updated_at > targetUser.updated_at.toISOString(),
      ).toBe(true);
      expect(
        (await user.findOneById(targetUser.id)).timeout_until!.toISOString(),
      ).toBe(timeoutUntil);

      const sessionResponse = await fetch(`${orchestrator.API_URL}/user`, {
        headers: { Cookie: `session_id=${targetSession.token}` },
      });
      expect(sessionResponse.status).toBe(401);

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
        name: "TimedOutUserError",
        message: expect.stringContaining("Esta conta está suspensa até "),
        action:
          "Aguarde o término do prazo de suspensão ou entre em contato com a administração.",
        status_code: 403,
      });
    });

    test.each([
      ["que não é uma data", "ontem"],
      ["já vencido", "2020-01-01T00:00:00.000Z"],
    ])("Com um prazo %s", async (situation, invalidTimeout) => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:user:status",
      ]);
      const targetUser = await orchestrator.createUser();

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}/timeout`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ timeout_until: invalidTimeout }),
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "A data e hora da suspensão devem ser válidas e futuras.",
        action: "Informe uma data e hora posteriores ao momento atual.",
        status_code: 400,
      });
      expect((await user.findOneById(targetUser.id)).timeout_until).toBeNull();
    });

    test("Sem informar o prazo", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:user:status",
      ]);
      const targetUser = await orchestrator.createUser();

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}/timeout`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({}),
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "Informe a data e hora de término da suspensão.",
        action: "Envie timeout_until como uma data/hora ISO 8601 futura.",
        status_code: 400,
      });
    });

    test("Suspendendo a própria conta", async () => {
      const { user: statusManager, session } =
        await orchestrator.createUserWithFeatures(["update:user:status"]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${statusManager.username}/timeout`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ timeout_until: timeoutUntil }),
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message:
          "Não é permitido aplicar ou remover a suspensão da própria conta administrativa.",
        action: "Selecione outro usuário para realizar esta operação.",
        status_code: 403,
      });
      expect(
        (await user.findOneById(statusManager.id)).timeout_until,
      ).toBeNull();
    });

    test("Suspendendo uma conta já banida", async () => {
      const { session } = await orchestrator.createUserWithFeatures(
        ["update:user:status"],
        { level: 10 },
      );
      const targetUser = await orchestrator.createUser();
      await orchestrator.banUser(targetUser);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}/timeout`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ timeout_until: timeoutUntil }),
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Não é possível suspender uma conta que já está banida.",
        action: "Remova o banimento antes de aplicar uma suspensão temporária.",
        status_code: 403,
      });
      expect((await user.findOneById(targetUser.id)).timeout_until).toBeNull();
    });

    test.each([
      ["igual", { level: 10 }],
      [
        "igual, mesmo com a edição do mesmo nível liberada",
        { level: 10, can_edit_same_level: true },
      ],
      ["superior", { level: 9 }],
    ])(
      "Suspendendo uma conta de nível %s",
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
          `${orchestrator.API_URL}/admin/users/${targetUser.username}/timeout`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Cookie: `session_id=${session.token}`,
            },
            body: JSON.stringify({ timeout_until: timeoutUntil }),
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
        expect(
          (await user.findOneById(targetUser.id)).timeout_until,
        ).toBeNull();
      },
    );
  });
});
