import { version as uuidVersion } from "uuid";

import orchestrator from "@/tests/orchestrator.ts";
import user from "@/models/user.ts";
import session from "@/models/session.ts";
import password from "@/models/password.ts";
import { ACTIVE_USER_FEATURES } from "@/configs/features.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("PATCH /api/v1/users/[username]", () => {
  // A mesma senha padrão de `orchestrator.createUser`.
  const currentPassword = "Senha_" + "Padrao_" + "V@l1d@" + "_1234";
  const newPassword = "Senha-" + "Atualizada-" + "Segura-" + "123!!";

  describe("Usuário anônimo", () => {
    test("Alterando um usuário", async () => {
      const createdUser = await orchestrator.createUser();

      const response = await fetch(
        `${orchestrator.API_URL}/users/${createdUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: "Nome atualizado pelo titular",
            username: "newUniqueUsername",
          }),
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action: 'Verifique se o seu usuário possui a feature "update:user".',
        status_code: 403,
      });
    });
  });

  describe("Usuário padrão", () => {
    test("Com foto de perfil em formato não permitido", async () => {
      const createdUser = await orchestrator.createUser();
      await orchestrator.activateUser(createdUser);
      const sessionObject = await orchestrator.createSession(createdUser);

      const response = await fetch(
        `${orchestrator.API_URL}/users/${createdUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${sessionObject.token}`,
          },
          body: JSON.stringify({
            profile_photo:
              "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=",
          }),
        },
      );

      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "O formato da imagem não é permitido.",
        action: "Envie uma imagem JPEG, PNG ou WebP.",
        status_code: 400,
      });
    });

    test("Com nome de usuário inexistente", async () => {
      const createdUser = await orchestrator.createUser();
      await orchestrator.activateUser(createdUser);
      const createdUserSessionObject =
        await orchestrator.createSession(createdUser);

      const response = await fetch(
        `${orchestrator.API_URL}/users/UsuarioInexistente`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${createdUserSessionObject.token}`,
          },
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

    test("Com nome de usuário duplicado", async () => {
      await orchestrator.createUser({
        username: "user1",
      });

      const user2 = await orchestrator.createUser({
        username: "user2",
      });
      await orchestrator.activateUser(user2);
      const user2SessionObject = await orchestrator.createSession(user2);

      const response = await fetch(`${orchestrator.API_URL}/users/user2`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${user2SessionObject.token}`,
        },
        body: JSON.stringify({
          username: "user1",
        }),
      });
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "O nome de usuário informado já está sendo utilizado.",
        action: "Utilize outro nome de usuário para realizar esta operação.",
        status_code: 400,
      });
    });

    test("Com email inválido", async () => {
      const createdUser = await orchestrator.createUser();
      await orchestrator.activateUser(createdUser);
      const createdUserSessionObject =
        await orchestrator.createSession(createdUser);

      const response = await fetch(
        `${orchestrator.API_URL}/users/${createdUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${createdUserSessionObject.token}`,
          },
          body: JSON.stringify({
            email: "emailInvalido",
            current_password: currentPassword,
          }),
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "O e-mail informado não possui um formato válido.",
        action:
          "Verifique se digitou o e-mail corretamente (ex: nome@dominio.com).",
        status_code: 400,
      });
    });

    test("Com o email sem ser um texto", async () => {
      const createdUser = await orchestrator.createUser();
      await orchestrator.activateUser(createdUser);
      const createdUserSessionObject =
        await orchestrator.createSession(createdUser);

      const response = await fetch(
        `${orchestrator.API_URL}/users/${createdUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${createdUserSessionObject.token}`,
          },
          body: JSON.stringify({
            email: { toString: "x" },
            current_password: currentPassword,
          }),
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "O e-mail é obrigatório.",
        action: "Informe um endereço de e-mail válido.",
        status_code: 400,
      });
    });

    test.each([
      [
        "nome de usuário inválido",
        { username: "usuario!" },
        "O nome de usuário contém caracteres não permitidos.",
        "Utilize somente letras sem acento, números, hífen (-) e sublinhado (_).",
      ],
      [
        "senha fraca",
        { password: "cur" + "ta", current_password: currentPassword },
        "A senha deve ter pelo menos 16 caracteres.",
        "Utilize uma senha com pelo menos 16 caracteres.",
      ],
    ])("Com %s", async (_description, body, message, action) => {
      const createdUser = await orchestrator.createUser();
      await orchestrator.activateUser(createdUser);
      const createdUserSessionObject =
        await orchestrator.createSession(createdUser);

      const response = await fetch(
        `${orchestrator.API_URL}/users/${createdUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${createdUserSessionObject.token}`,
          },
          body: JSON.stringify(body),
        },
      );
      expect(response.status).toBe(400);

      expect(await response.json()).toEqual({
        name: "ValidationError",
        message,
        action,
        status_code: 400,
      });
    });

    test("Com email duplicado", async () => {
      await orchestrator.createUser({
        email: "email1@jhonatancassante.com.br",
      });

      const createdUser2 = await orchestrator.createUser({
        email: "email2@jhonatancassante.com.br",
      });
      await orchestrator.activateUser(createdUser2);
      const createdUser2SessionObject =
        await orchestrator.createSession(createdUser2);

      const response = await fetch(
        `${orchestrator.API_URL}/users/${createdUser2.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${createdUser2SessionObject.token}`,
          },
          body: JSON.stringify({
            current_password: currentPassword,
            email: "email1@jhonatancassante.com.br",
          }),
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "O e-mail informado já está sendo utilizado.",
        action: "Utilize outro e-mail para realizar esta operação.",
        status_code: 400,
      });
    });

    test("Com nome de usuário único", async () => {
      const createdUser = await orchestrator.createUser();
      await orchestrator.activateUser(createdUser);
      const createdUserSessionObject =
        await orchestrator.createSession(createdUser);

      const response = await fetch(
        `${orchestrator.API_URL}/users/${createdUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${createdUserSessionObject.token}`,
          },
          body: JSON.stringify({
            username: "newUniqueUsername",
          }),
        },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        id: responseBody.id,
        username: "newUniqueUsername",
        name: createdUser.name,
        features: ACTIVE_USER_FEATURES,
        created_at: responseBody.created_at,
        updated_at: responseBody.updated_at,
      });

      expect(uuidVersion(responseBody.id)).toBe(4);
      expect(Date.parse(responseBody.created_at)).not.toBeNaN();
      expect(Date.parse(responseBody.updated_at)).not.toBeNaN();
      expect(responseBody.updated_at > responseBody.created_at).toBe(true);
    });

    test("Com o próprio nome de usuário em maiúsculas", async () => {
      const createdUser = await orchestrator.createUser();
      await orchestrator.activateUser(createdUser);
      const createdUserSessionObject =
        await orchestrator.createSession(createdUser);
      const newUsername = createdUser.username.toUpperCase();

      const response = await fetch(
        `${orchestrator.API_URL}/users/${createdUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${createdUserSessionObject.token}`,
          },
          body: JSON.stringify({ username: newUsername }),
        },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody.username).toBe(newUsername);
    });

    test("Com email único", async () => {
      const createdUser = await orchestrator.createUser();
      await orchestrator.activateUser(createdUser);
      const createdUserSessionObject =
        await orchestrator.createSession(createdUser);

      const response = await fetch(
        `${orchestrator.API_URL}/users/${createdUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${createdUserSessionObject.token}`,
          },
          body: JSON.stringify({
            current_password: currentPassword,
            email: "newUniqueEmail@jhonatancassante.com.br",
          }),
        },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        id: responseBody.id,
        username: createdUser.username,
        name: createdUser.username,
        features: ACTIVE_USER_FEATURES,
        created_at: responseBody.created_at,
        updated_at: responseBody.updated_at,
      });

      expect(uuidVersion(responseBody.id)).toBe(4);
      expect(Date.parse(responseBody.created_at)).not.toBeNaN();
      expect(Date.parse(responseBody.updated_at)).not.toBeNaN();

      // O e-mail só muda depois de confirmado pelo link enviado ao novo endereço.
      const beforeConfirmation = await user.findOneById(createdUser.id);
      expect(beforeConfirmation.email).toBe(createdUser.email);

      const lastEmail = await orchestrator.getLastEmail();
      expect(lastEmail.recipients).toEqual([
        "<newUniqueEmail@jhonatancassante.com.br>",
      ]);
      const tokenId = orchestrator.extractUUID(lastEmail.text);

      const confirm = () =>
        fetch(`${orchestrator.API_URL}/email-changes/${tokenId}`, {
          method: "PATCH",
        });
      expect((await confirm()).status).toBe(200);
      const afterConfirmation = await user.findOneById(createdUser.id);
      expect(afterConfirmation.email).toBe(
        "newUniqueEmail@jhonatancassante.com.br",
      );

      // O link só vale uma vez.
      expect((await confirm()).status).toBe(404);
    });

    test("Alterando email ou password sem a senha atual correta", async () => {
      const createdUser = await orchestrator.createUser();
      await orchestrator.activateUser(createdUser);
      const sessionObject = await orchestrator.createSession(createdUser);

      for (const body of [
        { password: newPassword },
        {
          email: "outro@example.com",
          current_password: "Senha-" + "Errada-" + "1!",
        },
      ]) {
        const response = await fetch(
          `${orchestrator.API_URL}/users/${createdUser.username}`,
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
              Cookie: `session_id=${sessionObject.token}`,
            },
            body: JSON.stringify(body),
          },
        );

        expect(response.status).toBe(400);
        expect(await response.json()).toEqual({
          name: "ValidationError",
          message: "A senha atual não confere.",
          action: "Informe sua senha atual para alterar o e-mail ou a senha.",
          status_code: 400,
        });
      }

      const userInDatabase = await user.findOneById(createdUser.id);
      expect(userInDatabase.password).toBe(createdUser.password);
    });

    test("Com um novo password", async () => {
      const createdUser = await orchestrator.createUser();
      await orchestrator.activateUser(createdUser);
      const createdUserSessionObject =
        await orchestrator.createSession(createdUser);

      const response = await fetch(
        `${orchestrator.API_URL}/users/${createdUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${createdUserSessionObject.token}`,
          },
          body: JSON.stringify({
            current_password: currentPassword,
            password: newPassword,
          }),
        },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        id: responseBody.id,
        username: createdUser.username,
        name: createdUser.name,
        features: ACTIVE_USER_FEATURES,
        created_at: responseBody.created_at,
        updated_at: responseBody.updated_at,
      });

      expect(uuidVersion(responseBody.id)).toBe(4);
      expect(Date.parse(responseBody.created_at)).not.toBeNaN();
      expect(Date.parse(responseBody.updated_at)).not.toBeNaN();
      expect(responseBody.updated_at > responseBody.created_at).toBe(true);

      const userInDatabase = await user.findOneByUsername(createdUser.username);
      const correctPasswordMatch = await password.compare(
        newPassword,
        userInDatabase.password,
      );

      expect(correctPasswordMatch).toBe(true);

      // As sessões antigas caem e quem trocou a senha recebe uma nova.
      await expect(
        session.findOneValidByToken(createdUserSessionObject.token),
      ).rejects.toThrow("Usuário não possui sessão ativa.");
      const newCookie = orchestrator.getSessionCookieObject(response);
      const newSession = await session.findOneValidByToken(newCookie!.value);
      expect(newSession.user_id).toBe(createdUser.id);
    });

    test("Alterando outro usuário", async () => {
      const user1 = await orchestrator.createUser();
      await orchestrator.activateUser(user1);
      const user1SessionObject = await orchestrator.createSession(user1);

      const user2 = await orchestrator.createUser();

      const response = await fetch(
        `${orchestrator.API_URL}/users/${user2.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${user1SessionObject.token}`,
          },
          body: JSON.stringify({
            username: "newUniqueUsernameToUser2",
          }),
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action: 'Verifique se o seu usuário possui a feature "update:user".',
        status_code: 403,
      });
    });

    test("Enviando campos que não podem ser alterados", async () => {
      const createdUser = await orchestrator.createUser();
      await orchestrator.activateUser(createdUser);
      const createdUserSessionObject =
        await orchestrator.createSession(createdUser);

      const response = await fetch(
        `${orchestrator.API_URL}/users/${createdUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${createdUserSessionObject.token}`,
          },
          body: JSON.stringify({
            id: "00000000-0000-4000-8000-000000000000",
            features: ["update:user:others", "create:migration"],
            created_at: "2000-01-01T00:00:00.000Z",
            position: "Administrador",
          }),
        },
      );
      expect(response.status).toBe(400);

      expect(await response.json()).toEqual({
        name: "ValidationError",
        message:
          "Os campos a seguir não podem ser alterados: id, features, created_at, position.",
        action: "Envie apenas name, username, email e password.",
        status_code: 400,
      });

      const userInDatabase = await user.findOneById(createdUser.id);
      expect(userInDatabase.id).toBe(createdUser.id);
      expect(userInDatabase.features).toEqual(ACTIVE_USER_FEATURES);
      expect(userInDatabase.created_at).toEqual(createdUser.created_at);
    });

    test.each([[[]], [null], ["texto"]])(
      "Enviando body que não é objeto (%p)",
      async (body) => {
        const createdUser = await orchestrator.createUser();
        await orchestrator.activateUser(createdUser);
        const createdUserSessionObject =
          await orchestrator.createSession(createdUser);
        const userBefore = await user.findOneById(createdUser.id);

        const response = await fetch(
          `${orchestrator.API_URL}/users/${createdUser.username}`,
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
              Cookie: `session_id=${createdUserSessionObject.token}`,
            },
            body: JSON.stringify(body),
          },
        );
        expect(response.status).toBe(400);

        expect(await response.json()).toEqual({
          name: "ValidationError",
          message: "O corpo da requisição deve ser um objeto JSON.",
          action: "Envie um objeto com os campos a serem alterados.",
          status_code: 400,
        });

        const userAfter = await user.findOneById(createdUser.id);
        expect(userAfter).toEqual(userBefore);
      },
    );
  });

  describe("Usuário privilegiado", () => {
    test("Alterando o email ou o password de quem tem mais permissões", async () => {
      const { session: actorSession } =
        await orchestrator.createUserWithFeatures(["update:user:others"], {
          level: 10,
        });

      const admin = await orchestrator.createUser();
      await orchestrator.activateUser(admin);
      await orchestrator.addFeaturesToUser(admin, [
        "update:user:others",
        "update:user:features",
      ]);

      for (const body of [
        { password: "Senha-" + "Do-Invasor-" + "123!!" },
        { email: "invasor@example.com" },
      ]) {
        const response = await fetch(
          `${orchestrator.API_URL}/users/${admin.username}`,
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
              Cookie: `session_id=${actorSession.token}`,
            },
            body: JSON.stringify(body),
          },
        );

        expect(response.status).toBe(403);
        expect(await response.json()).toEqual({
          name: "ForbiddenError",
          message:
            "Você não pode alterar o e-mail ou a senha de um usuário com permissões que você não possui.",
          action: "Peça a alteração a um administrador com essas permissões.",
          status_code: 403,
        });
      }

      const adminInDatabase = await user.findOneById(admin.id);
      expect(adminInDatabase.password).toBe(admin.password);
      expect(adminInDatabase.email).toBe(admin.email);
    });

    test("Com `update:user:others` alterando outro usuário", async () => {
      const { session: privilegedUserSessionObject } =
        await orchestrator.createUserWithFeatures(["update:user:others"], {
          level: 10,
        });

      const user2 = await orchestrator.createUser();

      const response = await fetch(
        `${orchestrator.API_URL}/users/${user2.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${privilegedUserSessionObject.token}`,
          },
          body: JSON.stringify({
            username: "newUniqueUsernameToUser2",
          }),
        },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        id: user2.id,
        username: "newUniqueUsernameToUser2",
        name: user2.username,
        created_at: responseBody.created_at,
        updated_at: responseBody.updated_at,
      });
    });

    test.each([
      ["o nome", { name: "Outro Nome" }],
      ["a foto", { profile_photo: "data:image/png;base64,AAAA" }],
    ])("Alterando %s de uma conta do mesmo nível", async (_field, body) => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:user:others",
      ]);
      const { user: targetUser } = await orchestrator.createUserWithFeatures(
        [],
      );

      const response = await fetch(
        `${orchestrator.API_URL}/users/${targetUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify(body),
        },
      );
      expect(response.status).toBe(403);

      expect(await response.json()).toEqual({
        name: "ForbiddenError",
        message:
          "Você não pode alterar uma conta com perfil de acesso de nível igual ou superior ao seu.",
        action:
          "Peça a alteração a alguém com um perfil de acesso de nível maior.",
        status_code: 403,
      });
      expect((await user.findOneById(targetUser.id)).name).toBe(
        targetUser.name,
      );
    });
  });
});
