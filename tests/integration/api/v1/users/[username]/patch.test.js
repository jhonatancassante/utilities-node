import { version as uuidVersion } from "uuid";

import orchestrator from "tests/orchestrator.js";
import user from "@/models/user.js";
import session from "@/models/session.js";
import password from "@/models/password.js";
import { ACTIVE_USER_FEATURES } from "@/models/activation.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("PATCH /api/v1/users/[username]", () => {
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
    test("Rejeita uma foto de perfil em formato não permitido", async () => {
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
      expect(await response.json()).toMatchObject({
        name: "ValidationError",
        message: "O formato da imagem não é permitido.",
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
            current_password: "Senha_Padrao_V@l1d@_1234",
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
            current_password: "Senha_Padrao_V@l1d@_1234",
            email: "email1@jhonatancassante.com.br",
          }),
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "O email informado já está sendo utilizado.",
        action: "Utilize outro email para realizar esta operação.",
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
            current_password: "Senha_Padrao_V@l1d@_1234",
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

    test("Com email ou password sem a senha atual correta", async () => {
      const createdUser = await orchestrator.createUser();
      await orchestrator.activateUser(createdUser);
      const sessionObject = await orchestrator.createSession(createdUser);

      for (const body of [
        { password: "Senha-Atualizada-Segura-123!!" },
        { email: "outro@example.com", current_password: "Senha-Errada-1!" },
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
        expect((await response.json()).message).toBe(
          "A senha atual não confere.",
        );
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
            current_password: "Senha_Padrao_V@l1d@_1234",
            password: "Senha-Atualizada-Segura-123!!",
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
        "Senha-Atualizada-Segura-123!!",
        userInDatabase.password,
      );

      expect(correctPasswordMatch).toBe(true);

      const incorrectPasswordMatch = await password.compare(
        "Senha-Anterior-Segura-123!!",
        userInDatabase.password,
      );

      expect(incorrectPasswordMatch).toBe(false);

      // As sessões antigas caem e quem trocou a senha recebe uma nova.
      await expect(
        session.findOneValidByToken(createdUserSessionObject.token),
      ).rejects.toThrow("Usuário não possui sessão ativa.");
      const newCookie = orchestrator.getSessionCookieObject(response);
      const newSession = await session.findOneValidByToken(newCookie.value);
      expect(newSession.user_id).toBe(createdUser.id);
    });

    test("Usuário1 tentando alterar o Usuário2", async () => {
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

    test("Enviando `id` de outro usuário no body", async () => {
      const user1 = await orchestrator.createUser();
      await orchestrator.activateUser(user1);
      const user1SessionObject = await orchestrator.createSession(user1);

      const user2 = await orchestrator.createUser();

      const response = await fetch(
        `${orchestrator.API_URL}/users/${user1.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${user1SessionObject.token}`,
          },
          body: JSON.stringify({
            id: user2.id,
            username: "usernameSomenteDoUsuario1",
          }),
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();
      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "Os campos a seguir não podem ser alterados: id.",
        action: "Envie apenas name, username, email e password.",
        status_code: 400,
      });

      const user1InDatabase = await user.findOneById(user1.id);
      expect(user1InDatabase.username).toBe(user1.username);

      const user2InDatabase = await user.findOneById(user2.id);
      expect(user2InDatabase.username).toBe(user2.username);
      expect(user2InDatabase.email).toBe(user2.email);
      expect(user2InDatabase.password).toBe(user2.password);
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
            features: ["update:user:others", "read:migration"],
            created_at: "2000-01-01T00:00:00.000Z",
            position: "Administrador",
          }),
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();
      expect(responseBody.message).toBe(
        "Os campos a seguir não podem ser alterados: id, features, created_at, position.",
      );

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

        const responseBody = await response.json();
        expect(responseBody.message).toBe(
          "O corpo da requisição deve ser um objeto JSON.",
        );

        const userAfter = await user.findOneById(createdUser.id);
        expect(userAfter).toEqual(userBefore);
      },
    );
  });

  describe("Usuário privilegiado", () => {
    test("Sem poder trocar o email ou o password de quem tem mais permissões", async () => {
      const actor = await orchestrator.createUser();
      await orchestrator.activateUser(actor);
      await orchestrator.addFeaturesToUser(actor, ["update:user:others"]);
      const actorSession = await orchestrator.createSession(actor);

      const admin = await orchestrator.createUser();
      await orchestrator.activateUser(admin);
      await orchestrator.addFeaturesToUser(admin, [
        "update:user:others",
        "update:user:features",
      ]);

      for (const body of [
        { password: "Senha-Do-Invasor-123!!" },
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
      }

      const adminInDatabase = await user.findOneById(admin.id);
      expect(adminInDatabase.password).toBe(admin.password);
      expect(adminInDatabase.email).toBe(admin.email);
    });

    test("Com `update:user:other` tentando alterar o Usuário2", async () => {
      const privilegedUser = await orchestrator.createUser();
      await orchestrator.activateUser(privilegedUser);
      await orchestrator.addFeaturesToUser(privilegedUser, [
        "update:user:others",
      ]);
      const privilegedUserSessionObject =
        await orchestrator.createSession(privilegedUser);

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
  });
});
