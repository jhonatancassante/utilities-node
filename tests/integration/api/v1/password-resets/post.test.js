import database from "@/infra/database.js";
import webserver from "@/infra/webserver.js";
import passwordReset from "@/models/password-reset.js";
import orchestrator from "@/tests/orchestrator.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
  await orchestrator.deleteAllEmail();
});

const GENERIC_MESSAGE =
  "Se o e-mail informado estiver cadastrado, enviaremos as instruções para redefinir a senha.";

function requestReset(body) {
  return fetch(`${orchestrator.API_URL}/password-resets`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

async function countTokens(userId) {
  const results = await database.query({
    text: "SELECT * FROM user_password_reset_tokens WHERE user_id = $1 ORDER BY created_at;",
    values: [userId],
  });
  return results.rows;
}

describe("POST /api/v1/password-resets", () => {
  describe("Usuário anônimo", () => {
    test("Com conta ativa, envia o e-mail com o link", async () => {
      const createdUser = await orchestrator.createUser({
        username: "resetAtivo",
        email: "reset-ativo@example.com",
      });
      await orchestrator.activateUser(createdUser);

      const response = await requestReset({ email: "RESET-ativo@example.com" });
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ message: GENERIC_MESSAGE });

      const [token] = await countTokens(createdUser.id);
      expect(token.used_at).toBeNull();

      const lastEmail = await orchestrator.getLastEmail();
      expect(lastEmail.recipients[0]).toBe("<reset-ativo@example.com>");
      expect(lastEmail.subject).toBe(
        "Recupere sua senha no site jhonatancassante.com.br",
      );
      expect(lastEmail.text).toContain(
        `${webserver.origin}/login/recover/${token.id}`,
      );
    });

    test("Com e-mail inexistente, responde igual e não envia nada", async () => {
      await orchestrator.deleteAllEmail();

      const response = await requestReset({ email: "ninguem@example.com" });
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ message: GENERIC_MESSAGE });
      expect(await orchestrator.getLastEmail()).toBeNull();
    });

    test("Com conta ainda não ativada, não envia nada", async () => {
      await orchestrator.deleteAllEmail();
      const createdUser = await orchestrator.createUser({
        email: "nao-ativado@example.com",
      });

      const response = await requestReset({ email: "nao-ativado@example.com" });
      expect(response.status).toBe(200);
      expect(await countTokens(createdUser.id)).toHaveLength(0);
      expect(await orchestrator.getLastEmail()).toBeNull();
    });

    test("Dentro do intervalo mínimo, não envia um segundo e-mail", async () => {
      await orchestrator.deleteAllEmail();
      const createdUser = await orchestrator.createUser({
        email: "intervalo@example.com",
      });
      await orchestrator.activateUser(createdUser);

      await requestReset({ email: "intervalo@example.com" });
      await requestReset({ email: "intervalo@example.com" });

      expect(await countTokens(createdUser.id)).toHaveLength(1);
    });

    test("Um novo pedido invalida o link anterior", async () => {
      const createdUser = await orchestrator.createUser({
        email: "novo-link@example.com",
      });
      await orchestrator.activateUser(createdUser);

      const oldToken = await passwordReset.create(createdUser.id);
      await database.query({
        text: "UPDATE user_password_reset_tokens SET created_at = created_at - interval '5 minutes' WHERE id = $1;",
        values: [oldToken.id],
      });

      await requestReset({ email: "novo-link@example.com" });

      const tokens = await countTokens(createdUser.id);
      expect(tokens).toHaveLength(2);
      expect(tokens[0].used_at).not.toBeNull();
      expect(tokens[1].used_at).toBeNull();
    });

    test.each([
      ["sem e-mail", {}],
      ["e-mail inválido", { email: "invalido" }],
      ["e-mail que não é texto", { email: 123 }],
    ])("Com %s", async (_, body) => {
      const response = await requestReset(body);
      expect(response.status).toBe(400);
      expect((await response.json()).name).toBe("ValidationError");
    });

    test("Com corpo que não é objeto", async () => {
      const response = await requestReset([]);
      expect(response.status).toBe(400);
    });
  });
});
