import { randomUUID } from "node:crypto";

import database from "@/infra/database.ts";
import emailChange from "@/models/email-change.ts";
import user from "@/models/user.ts";
import orchestrator from "@/tests/orchestrator.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

const INVALID_TOKEN_ERROR = {
  name: "NotFoundError",
  message:
    "O link de confirmação de e-mail não foi encontrado no sistema, já foi utilizado ou expirou.",
  action: "Altere o e-mail novamente no seu perfil para receber outro link.",
  status_code: 404,
};

async function createEmailChange(newEmail: string) {
  const createdUser = await orchestrator.createUser();
  const tokenId = randomUUID();
  await emailChange.save(tokenId, createdUser.id, newEmail);
  return { createdUser, tokenId };
}

function confirm(tokenId: string, headers?: HeadersInit) {
  return fetch(`${orchestrator.API_URL}/email-changes/${tokenId}`, {
    method: "PATCH",
    headers,
  });
}

describe("PATCH /api/v1/email-changes/[token_id]", () => {
  describe("Usuário anônimo", () => {
    test("Com um token válido", async () => {
      const { createdUser, tokenId } = await createEmailChange(
        "confirmado@example.com",
      );

      const response = await confirm(tokenId);
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ confirmed: true });

      const userInDatabase = await user.findOneById(createdUser.id);
      expect(userInDatabase.email).toBe("confirmado@example.com");
    });

    test("Com um cookie de sessão inválido", async () => {
      const { createdUser, tokenId } = await createEmailChange(
        "cookie-antigo@example.com",
      );

      const response = await confirm(tokenId, {
        Cookie: "session_id=sessao-inexistente",
      });
      expect(response.status).toBe(200);

      const userInDatabase = await user.findOneById(createdUser.id);
      expect(userInDatabase.email).toBe("cookie-antigo@example.com");
    });

    test.each([[randomUUID()], ["nao-e-uuid"]])(
      "Com o token inexistente ou inválido %s",
      async (tokenId) => {
        const response = await confirm(tokenId);
        expect(response.status).toBe(404);
        expect(await response.json()).toEqual(INVALID_TOKEN_ERROR);
      },
    );

    test("Com um token expirado", async () => {
      const { createdUser, tokenId } = await createEmailChange(
        "expirado@example.com",
      );
      await database.query({
        text: `
          UPDATE
            user_email_change_tokens
          SET
            expires_at = NOW()
          WHERE
            id = $1
        ;`,
        values: [tokenId],
      });

      const response = await confirm(tokenId);
      expect(response.status).toBe(404);
      expect(await response.json()).toEqual(INVALID_TOKEN_ERROR);

      const userInDatabase = await user.findOneById(createdUser.id);
      expect(userInDatabase.email).toBe(createdUser.email);
    });

    test("Com um token anterior ao mais recente", async () => {
      const { createdUser, tokenId } = await createEmailChange(
        "primeiro@example.com",
      );
      await emailChange.save(
        randomUUID(),
        createdUser.id,
        "segundo@example.com",
      );

      const response = await confirm(tokenId);
      expect(response.status).toBe(404);
      expect(await response.json()).toEqual(INVALID_TOKEN_ERROR);
    });

    test("Com o e-mail cadastrado por outra conta depois do pedido", async () => {
      const { createdUser, tokenId } = await createEmailChange(
        "disputado@example.com",
      );
      await orchestrator.createUser({ email: "disputado@example.com" });

      const response = await confirm(tokenId);
      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "O e-mail informado já está sendo utilizado.",
        action: "Utilize outro e-mail para realizar esta operação.",
        status_code: 400,
      });

      const userInDatabase = await user.findOneById(createdUser.id);
      expect(userInDatabase.email).toBe(createdUser.email);
    });
  });
});
