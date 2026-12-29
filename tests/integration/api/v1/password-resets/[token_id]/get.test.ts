import passwordReset from "@/models/password-reset.ts";
import orchestrator from "@/tests/orchestrator.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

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

describe("GET /api/v1/password-resets/[token_id]", () => {
  describe("Usuário anônimo", () => {
    test("Com token válido", async () => {
      const createdUser = await orchestrator.createUser();
      await orchestrator.activateUser(createdUser);
      const token = await passwordReset.create(createdUser.id);

      const response = await fetch(url(token.id));
      expect(response.status).toBe(200);

      expect(await response.json()).toEqual({
        expires_at: token.expires_at.toISOString(),
      });
    });

    test("Com token inexistente", async () => {
      const response = await fetch(url("00000000-0000-0000-0000-000000000000"));
      expect(response.status).toBe(404);

      expect(await response.json()).toEqual(INVALID_TOKEN_ERROR);
    });

    test("Com token em formato inválido", async () => {
      const response = await fetch(url("nao-e-uuid"));
      expect(response.status).toBe(404);

      expect(await response.json()).toEqual(INVALID_TOKEN_ERROR);
    });
  });

  describe("Usuário padrão", () => {
    test("Com token válido", async () => {
      const createdUser = await orchestrator.createUser();
      await orchestrator.activateUser(createdUser);
      const sessionObject = await orchestrator.createSession(createdUser);
      const token = await passwordReset.create(createdUser.id);

      const response = await fetch(url(token.id), {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });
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
