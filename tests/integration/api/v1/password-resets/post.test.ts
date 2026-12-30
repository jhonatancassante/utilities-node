import database from "@/infra/database.ts";
import webserver from "@/infra/webserver.ts";
import passwordReset from "@/models/password-reset.ts";
import orchestrator from "@/tests/orchestrator.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
  await orchestrator.deleteAllEmail();
});

const GENERIC_MESSAGE =
  "Se o e-mail informado estiver cadastrado, enviaremos as instruções para redefinir a senha.";

function requestReset(body: unknown) {
  return fetch(`${orchestrator.API_URL}/password-resets`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

async function findTokens(userId: string) {
  const results = await database.query({
    text: `
      SELECT
        *
      FROM
        user_password_reset_tokens
      WHERE
        user_id = $1
      ORDER BY
        created_at
    ;`,
    values: [userId],
  });
  return results.rows;
}

describe("POST /api/v1/password-resets", () => {
  describe("Usuário anônimo", () => {
    test("Com o e-mail de uma conta ativa", async () => {
      const createdUser = await orchestrator.createUser({
        username: "resetAtivo",
        email: "reset-ativo@example.com",
      });
      await orchestrator.activateUser(createdUser);

      const response = await requestReset({ email: "RESET-ativo@example.com" });
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ message: GENERIC_MESSAGE });

      const [token] = await findTokens(createdUser.id);
      expect(token!.used_at).toBeNull();

      const lastEmail = await orchestrator.getLastEmail();
      expect(lastEmail.recipients[0]).toBe("<reset-ativo@example.com>");
      expect(lastEmail.subject).toBe(
        "Recupere sua senha no site jhonatancassante.com.br",
      );
      expect(lastEmail.text).toContain(
        `${webserver.origin}/login/recover/${token!.id}`,
      );
    });

    test("Com e-mail inexistente", async () => {
      await orchestrator.deleteAllEmail();

      const response = await requestReset({ email: "ninguem@example.com" });
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ message: GENERIC_MESSAGE });
      expect(await orchestrator.getLastEmail()).toBeNull();
    });

    test("Com o e-mail de uma conta ainda não ativada", async () => {
      await orchestrator.deleteAllEmail();
      const createdUser = await orchestrator.createUser({
        email: "nao-ativado@example.com",
      });

      const response = await requestReset({ email: "nao-ativado@example.com" });
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ message: GENERIC_MESSAGE });
      expect(await findTokens(createdUser.id)).toHaveLength(0);
      expect(await orchestrator.getLastEmail()).toBeNull();
    });

    test("Com um segundo pedido dentro do intervalo mínimo", async () => {
      await orchestrator.deleteAllEmail();
      const createdUser = await orchestrator.createUser({
        email: "intervalo@example.com",
      });
      await orchestrator.activateUser(createdUser);

      await requestReset({ email: "intervalo@example.com" });
      await requestReset({ email: "intervalo@example.com" });

      expect(await findTokens(createdUser.id)).toHaveLength(1);
    });

    test("Com um novo pedido, invalidando o link anterior", async () => {
      const createdUser = await orchestrator.createUser({
        email: "novo-link@example.com",
      });
      await orchestrator.activateUser(createdUser);

      const oldToken = await passwordReset.create(createdUser.id);
      await database.query({
        text: `
          UPDATE
            user_password_reset_tokens
          SET
            created_at = created_at - interval '5 minutes'
          WHERE
            id = $1
        ;`,
        values: [oldToken.id],
      });

      await requestReset({ email: "novo-link@example.com" });

      const tokens = await findTokens(createdUser.id);
      expect(tokens).toHaveLength(2);
      expect(tokens[0]!.used_at).not.toBeNull();
      expect(tokens[1]!.used_at).toBeNull();
    });

    test.each([
      [
        "sem e-mail",
        {},
        "O e-mail é obrigatório.",
        "Informe um endereço de e-mail válido.",
      ],
      [
        "e-mail inválido",
        { email: "invalido" },
        "O e-mail informado não possui um formato válido.",
        "Verifique se digitou o e-mail corretamente (ex: nome@dominio.com).",
      ],
      [
        "e-mail que não é texto",
        { email: 123 },
        "O e-mail é obrigatório.",
        "Informe um endereço de e-mail válido.",
      ],
      [
        "corpo que não é objeto",
        [],
        "O corpo da requisição deve ser um objeto JSON.",
        "Envie um objeto com o campo email.",
      ],
    ])("Com %s", async (_, body, message, action) => {
      const response = await requestReset(body);
      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({
        name: "ValidationError",
        message,
        action,
        status_code: 400,
      });
    });
  });

  describe("Usuário padrão", () => {
    test("Já logado", async () => {
      const { user: createdUser, session } =
        await orchestrator.createUserWithFeatures([]);

      const response = await fetch(`${orchestrator.API_URL}/password-resets`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({ email: createdUser.email }),
      });
      expect(response.status).toBe(403);
      expect(await response.json()).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "create:password_reset".',
        status_code: 403,
      });
      expect(await findTokens(createdUser.id)).toHaveLength(0);
    });
  });
});
