import { jest } from "@jest/globals";
import database from "@/infra/database.ts";
import password from "@/models/password.ts";
import passwordReset from "@/models/password-reset.ts";
import session from "@/models/session.ts";
import user from "@/models/user.ts";
import orchestrator from "@/tests/orchestrator.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

const NEW_PASSWORD = "Nova-" + "Senha-" + "Recuperada-" + "2026!";
const OLD_PASSWORD = "Senha_" + "Padrao_" + "V@l1d@" + "_1234";
const WEAK_PASSWORD = "cur" + "ta";
const INVALID_TOKEN_ERROR = {
  name: "NotFoundError",
  message:
    "O link de recuperação de senha não foi encontrado no sistema, já foi utilizado ou expirou.",
  action: "Solicite um novo link de recuperação de senha.",
  status_code: 404,
};

function url(tokenId: string) {
  return `${orchestrator.API_URL}/password-resets/${tokenId}`;
}

function resetPassword(
  tokenId: string,
  password: string | undefined,
  sessionToken?: string,
) {
  return fetch(url(tokenId), {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...(sessionToken && { Cookie: `session_id=${sessionToken}` }),
    },
    body: JSON.stringify({ password }),
  });
}

function login(email: string, password: string) {
  return fetch(`${orchestrator.API_URL}/sessions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
}

async function createActiveUser(email: string) {
  const createdUser = await orchestrator.createUser({ email });
  await orchestrator.activateUser(createdUser);
  return createdUser;
}

describe("PATCH /api/v1/password-resets/[token_id]", () => {
  describe("Usuário anônimo", () => {
    test("Com token válido e senha forte", async () => {
      const createdUser = await createActiveUser("patch-ok@example.com");
      const token = await passwordReset.create(createdUser.id);

      const response = await resetPassword(token.id, NEW_PASSWORD);
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toEqual({ used_at: responseBody.used_at });
      expect(Date.parse(responseBody.used_at)).not.toBeNaN();

      const userInDatabase = await user.findOneById(createdUser.id);
      expect(
        await password.compare(NEW_PASSWORD, userInDatabase.password),
      ).toBe(true);
    });

    test("Com token válido, trocando a senha de acesso", async () => {
      const createdUser = await createActiveUser("patch-login@example.com");
      const token = await passwordReset.create(createdUser.id);

      await resetPassword(token.id, NEW_PASSWORD);

      expect(
        (await login("patch-login@example.com", NEW_PASSWORD)).status,
      ).toBe(202);
      expect(
        (await login("patch-login@example.com", OLD_PASSWORD)).status,
      ).toBe(401);
    });

    test("Com token válido, encerrando as sessões da conta", async () => {
      const createdUser = await createActiveUser("patch-sessao@example.com");
      const oldSession = await session.create(createdUser.id);
      const token = await passwordReset.create(createdUser.id);

      await resetPassword(token.id, NEW_PASSWORD);

      await expect(
        session.findOneValidByToken(oldSession.token),
      ).rejects.toMatchObject({ statusCode: 401 });
    });

    test("Com token já utilizado", async () => {
      const createdUser = await createActiveUser("patch-usado@example.com");
      const token = await passwordReset.create(createdUser.id);
      await resetPassword(token.id, NEW_PASSWORD);

      const response = await resetPassword(token.id, NEW_PASSWORD);
      expect(response.status).toBe(404);

      expect(await response.json()).toEqual(INVALID_TOKEN_ERROR);
    });

    test("Com token inexistente", async () => {
      const response = await resetPassword(
        "00000000-0000-0000-0000-000000000000",
        NEW_PASSWORD,
      );
      expect(response.status).toBe(404);

      expect(await response.json()).toEqual(INVALID_TOKEN_ERROR);
    });

    test("Com token expirado", async () => {
      jest.useFakeTimers({
        now: new Date(Date.now() - passwordReset.EXPIRATION_IN_MILLISECONDS),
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
      const createdUser = await createActiveUser("patch-expirado@example.com");
      const token = await passwordReset.create(createdUser.id);
      jest.useRealTimers();

      const response = await resetPassword(token.id, NEW_PASSWORD);

      expect(response.status).toBe(404);

      expect(await response.json()).toEqual(INVALID_TOKEN_ERROR);
    });

    test("Com senha fraca", async () => {
      const createdUser = await createActiveUser("patch-fraca@example.com");
      const token = await passwordReset.create(createdUser.id);

      const response = await resetPassword(token.id, WEAK_PASSWORD);
      expect(response.status).toBe(400);

      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "A senha deve ter pelo menos 16 caracteres.",
        action: "Utilize uma senha com pelo menos 16 caracteres.",
        status_code: 400,
      });
    });

    test("Com senha fraca, mantendo o link utilizável", async () => {
      const createdUser = await createActiveUser("patch-mantem@example.com");
      const token = await passwordReset.create(createdUser.id);

      await resetPassword(token.id, WEAK_PASSWORD);

      const results = await database.query({
        text: `
          SELECT
            used_at
          FROM
            user_password_reset_tokens
          WHERE
            id = $1
        ;`,
        values: [token.id],
      });
      expect(results.rows[0]!.used_at).toBeNull();
      expect((await resetPassword(token.id, NEW_PASSWORD)).status).toBe(200);
    });

    test("Com senha ausente", async () => {
      const createdUser = await createActiveUser("patch-vazia@example.com");
      const token = await passwordReset.create(createdUser.id);

      const response = await resetPassword(token.id, undefined);
      expect(response.status).toBe(400);

      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "A senha é obrigatória.",
        action: "Informe uma senha para continuar.",
        status_code: 400,
      });
    });

    test("Com duas requisições simultâneas", async () => {
      const createdUser = await createActiveUser("patch-corrida@example.com");
      const token = await passwordReset.create(createdUser.id);

      const responses = await Promise.all([
        resetPassword(token.id, NEW_PASSWORD),
        resetPassword(token.id, NEW_PASSWORD),
      ]);

      expect(responses.map((response) => response.status).sort()).toEqual([
        200, 404,
      ]);
    });
  });

  describe("Usuário padrão", () => {
    test("Com token válido", async () => {
      const createdUser = await createActiveUser("patch-padrao@example.com");
      const sessionObject = await orchestrator.createSession(createdUser);
      const token = await passwordReset.create(createdUser.id);

      const response = await resetPassword(
        token.id,
        NEW_PASSWORD,
        sessionObject.token,
      );
      expect(response.status).toBe(403);

      expect(await response.json()).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "update:password_reset".',
        status_code: 403,
      });
    });
  });
});
