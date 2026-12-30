import { jest } from "@jest/globals";
import { version as uuidVersion } from "uuid";
import activation from "@/models/activation.ts";
import session from "@/models/session.ts";
import user from "@/models/user.ts";
import orchestrator from "@/tests/orchestrator.ts";
import { ACTIVE_USER_FEATURES } from "@/configs/features.ts";
import { DEFAULT_ROLE_ID, ESSENTIAL_FEATURES } from "@/configs/features.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("PATCH /api/v1/activations/[token_id]", () => {
  describe("Usuário anônimo", () => {
    test.each([
      ["inexistente", "00000000-0000-0000-0000-000000000000"],
      ["malformado", "nao-e-um-uuid"],
    ])("Com um token %s", async (_, nonexistentToken) => {
      const response = await fetch(
        `${orchestrator.API_URL}/activations/${nonexistentToken}`,
        {
          method: "PATCH",
        },
      );
      expect(response.status).toBe(404);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "NotFoundError",
        message:
          "O token de ativação utilizado não foi encontrado no sistema ou expirou.",
        action: "Faça um novo cadastro.",
        status_code: 404,
      });
    });

    test("Com um token expirado", async () => {
      jest.useFakeTimers({
        now: new Date(Date.now() - activation.EXPIRATION_IN_MILLISECONDS),
        // Falsifica só o Date. Os demais continuam reais.
        doNotFake: [
          "nextTick",
          "setImmediate",
          "clearImmediate",
          "setTimeout",
          "clearTimeout",
          "setInterval",
          "clearInterval",
          "queueMicrotask",
          "performance",
          "hrtime",
        ],
      });

      const createdUser = await orchestrator.createUser();
      const expiredActivationToken = await activation.create(createdUser.id);

      jest.useRealTimers();

      const response = await fetch(
        `${orchestrator.API_URL}/activations/${expiredActivationToken.id}`,
        {
          method: "PATCH",
        },
      );
      expect(response.status).toBe(404);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "NotFoundError",
        message:
          "O token de ativação utilizado não foi encontrado no sistema ou expirou.",
        action: "Faça um novo cadastro.",
        status_code: 404,
      });
    });

    test("Com um token usado", async () => {
      const createdUser = await orchestrator.createUser();
      const activationToken = await activation.create(createdUser.id);

      const response1 = await fetch(
        `${orchestrator.API_URL}/activations/${activationToken.id}`,
        {
          method: "PATCH",
        },
      );
      expect(response1.status).toBe(200);

      const response2 = await fetch(
        `${orchestrator.API_URL}/activations/${activationToken.id}`,
        {
          method: "PATCH",
        },
      );
      expect(response2.status).toBe(404);

      const response2Body = await response2.json();

      expect(response2Body).toEqual({
        name: "NotFoundError",
        message:
          "O token de ativação utilizado não foi encontrado no sistema ou expirou.",
        action: "Faça um novo cadastro.",
        status_code: 404,
      });
    });

    test("Com um token válido", async () => {
      const createdUser = await orchestrator.createUser();
      const activationToken = await activation.create(createdUser.id);

      const response = await fetch(
        `${orchestrator.API_URL}/activations/${activationToken.id}`,
        {
          method: "PATCH",
        },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        id: activationToken.id,
        used_at: responseBody.used_at,
        user_id: activationToken.user_id,
        expires_at: activationToken.expires_at.toISOString(),
        created_at: activationToken.created_at.toISOString(),
        updated_at: responseBody.updated_at,
      });

      expect(uuidVersion(responseBody.id)).toBe(4);
      expect(uuidVersion(responseBody.user_id)).toBe(4);

      expect(Date.parse(responseBody.used_at)).not.toBeNaN();
      expect(Date.parse(responseBody.expires_at)).not.toBeNaN();
      expect(Date.parse(responseBody.created_at)).not.toBeNaN();
      expect(Date.parse(responseBody.updated_at)).not.toBeNaN();
      expect(responseBody.updated_at > responseBody.created_at).toBe(true);

      const createdAt = new Date(responseBody.created_at);
      const expiresAt = new Date(responseBody.expires_at);

      expect(expiresAt > createdAt).toBe(true);

      const actualLifetimeInMilliseconds =
        expiresAt.getTime() - createdAt.getTime();

      const lifetimeDifferenceInMilliseconds =
        activation.EXPIRATION_IN_MILLISECONDS - actualLifetimeInMilliseconds;

      expect(Math.abs(lifetimeDifferenceInMilliseconds)).toBeLessThanOrEqual(
        1000,
      );

      const activatedUser = await user.findOneById(responseBody.user_id);
      expect(activatedUser.features).toEqual(ACTIVE_USER_FEATURES);
      expect(activatedUser.standalone_features).toEqual(ESSENTIAL_FEATURES);
      expect(activatedUser.role!.id).toBe(DEFAULT_ROLE_ID);
    });

    test("Com um perfil de acesso já dado pela administração, que é mantido", async () => {
      const createdUser = await orchestrator.createUser();
      const role = await orchestrator.createRole(["read:usage"]);
      await orchestrator.giveRoleToUser(createdUser, role);
      const activationToken = await activation.create(createdUser.id);

      const response = await fetch(
        `${orchestrator.API_URL}/activations/${activationToken.id}`,
        { method: "PATCH" },
      );
      expect(response.status).toBe(200);

      const activatedUser = await user.findOneById(createdUser.id);
      expect(activatedUser.role!.id).toBe(role.id);
    });

    test("Com duas requisições simultâneas e o mesmo token", async () => {
      const createdUser = await orchestrator.createUser();
      const activationToken = await activation.create(createdUser.id);

      const responses = await Promise.all(
        [1, 2].map(() =>
          fetch(`${orchestrator.API_URL}/activations/${activationToken.id}`, {
            method: "PATCH",
          }),
        ),
      );

      expect(responses.map((r) => r.status).sort()).toEqual([200, 404]);

      const activatedUser = await user.findOneById(createdUser.id);
      expect(activatedUser.features).toEqual(ACTIVE_USER_FEATURES);
    });

    test("Com um token válido e um cookie `session_id` expirado", async () => {
      const oldUser = await orchestrator.createUser();
      await orchestrator.activateUser(oldUser);
      const oldSession = await orchestrator.createSession(oldUser);
      await session.expireById(oldSession.id);

      const newUser = await orchestrator.createUser();
      const activationToken = await activation.create(newUser.id);

      const response = await fetch(
        `${orchestrator.API_URL}/activations/${activationToken.id}`,
        {
          method: "PATCH",
          headers: { Cookie: `session_id=${oldSession.token}` },
        },
      );
      expect(response.status).toBe(200);

      const sessionCookie = orchestrator.getSessionCookieObject(response);
      expect(sessionCookie!.value).toBe("invalid");
      expect(sessionCookie!.maxAge).toBe(-1);

      const activatedUser = await user.findOneById(newUser.id);
      expect(activatedUser.features).toEqual(ACTIVE_USER_FEATURES);
    });

    test("Com um token válido mas de um usuário já ativo", async () => {
      const createdUser = await orchestrator.createUser();
      await orchestrator.activateUser(createdUser);
      const activationToken = await activation.create(createdUser.id);

      const response = await fetch(
        `${orchestrator.API_URL}/activations/${activationToken.id}`,
        {
          method: "PATCH",
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não pode mais utilizar tokens de ativação.",
        action: "Entre em contato com o suporte.",
        status_code: 403,
      });
    });
  });

  describe("Usuário padrão", () => {
    test("Com o token válido de outro usuário", async () => {
      const user1 = await orchestrator.createUser();
      await orchestrator.activateUser(user1);
      const user1SessionObject = await orchestrator.createSession(user1);

      const user2 = await orchestrator.createUser();
      const user2ActivationToken = await activation.create(user2.id);

      const response = await fetch(
        `${orchestrator.API_URL}/activations/${user2ActivationToken.id}`,
        {
          method: "PATCH",
          headers: {
            Cookie: `session_id=${user1SessionObject.token}`,
          },
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "read:activation_token".',
        status_code: 403,
      });
    });
  });
});
