import { jest } from "@jest/globals";
import database from "@/infra/database.js";
import passwordReset from "@/models/password-reset.js";
import session from "@/models/session.js";
import orchestrator from "@/tests/orchestrator.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

const NEW_PASSWORD = "Nova-Senha-Recuperada-2026!";
const INVALID_TOKEN_MESSAGE =
  "O link de recuperação de senha não foi encontrado no sistema, já foi utilizado ou expirou.";

function url(tokenId) {
  return `${orchestrator.API_URL}/password-resets/${tokenId}`;
}

function resetPassword(tokenId, password) {
  return fetch(url(tokenId), {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
}

function login(email, password) {
  return fetch(`${orchestrator.API_URL}/sessions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
}

async function createActiveUser(email) {
  const createdUser = await orchestrator.createUser({ email });
  await orchestrator.activateUser(createdUser);
  return createdUser;
}

describe("GET /api/v1/password-resets/[token_id]", () => {
  describe("Usuário anônimo", () => {
    test("Com token válido", async () => {
      const createdUser = await createActiveUser("get-valido@example.com");
      const token = await passwordReset.create(createdUser.id);

      const response = await fetch(url(token.id));
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({
        expires_at: expect.any(String),
      });
    });

    test.each([
      ["inexistente", "00000000-0000-0000-0000-000000000000"],
      ["com formato inválido", "nao-e-uuid"],
    ])("Com token %s", async (_, tokenId) => {
      const response = await fetch(url(tokenId));
      expect(response.status).toBe(404);
      expect((await response.json()).message).toBe(INVALID_TOKEN_MESSAGE);
    });
  });
});

describe("PATCH /api/v1/password-resets/[token_id]", () => {
  describe("Usuário anônimo", () => {
    test("Redefine a senha, encerra sessões e consome o token", async () => {
      const createdUser = await createActiveUser("patch-ok@example.com");
      const oldSession = await session.create(createdUser.id);
      const token = await passwordReset.create(createdUser.id);

      const response = await resetPassword(token.id, NEW_PASSWORD);
      expect(response.status).toBe(200);
      expect((await response.json()).used_at).not.toBeNull();

      expect((await login("patch-ok@example.com", NEW_PASSWORD)).status).toBe(
        201,
      );
      expect(
        (await login("patch-ok@example.com", "Senha_Padrao_V@l1d@_1234"))
          .status,
      ).toBe(401);

      await expect(
        session.findOneValidByToken(oldSession.token),
      ).rejects.toMatchObject({ statusCode: 401 });

      const secondResponse = await resetPassword(token.id, NEW_PASSWORD);
      expect(secondResponse.status).toBe(404);
    });

    test("Com senha fraca, devolve o erro e mantém o link utilizável", async () => {
      const createdUser = await createActiveUser("patch-fraca@example.com");
      const token = await passwordReset.create(createdUser.id);

      const response = await resetPassword(token.id, "curta");
      expect(response.status).toBe(400);
      expect((await response.json()).message).toBe(
        "A senha deve ter pelo menos 16 caracteres.",
      );

      const results = await database.query({
        text: "SELECT used_at FROM user_password_reset_tokens WHERE id = $1;",
        values: [token.id],
      });
      expect(results.rows[0].used_at).toBeNull();
      expect((await resetPassword(token.id, NEW_PASSWORD)).status).toBe(200);
    });

    test("Com senha ausente", async () => {
      const createdUser = await createActiveUser("patch-vazia@example.com");
      const token = await passwordReset.create(createdUser.id);

      const response = await resetPassword(token.id, undefined);
      expect(response.status).toBe(400);
    });

    test("Com token inexistente", async () => {
      const response = await resetPassword(
        "00000000-0000-0000-0000-000000000000",
        NEW_PASSWORD,
      );
      expect(response.status).toBe(404);
      expect((await response.json()).action).toBe(
        "Solicite um novo link de recuperação de senha.",
      );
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
    });

    test("Com duas requisições simultâneas, só uma tem sucesso", async () => {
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
});
