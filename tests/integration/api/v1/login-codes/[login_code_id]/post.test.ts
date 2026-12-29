import { randomUUID } from "node:crypto";
import { version as uuidVersion } from "uuid";

import database from "@/infra/database.ts";
import loginCode from "@/models/login-code.ts";
import session from "@/models/session.ts";
import user from "@/models/user.ts";
import orchestrator from "@/tests/orchestrator.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
  await orchestrator.deleteAllEmail();
});

async function createLoginCode() {
  const createdUser = await orchestrator.createUser();
  await orchestrator.activateUser(createdUser);
  const { id } = await loginCode.send(createdUser);
  const { text } = await orchestrator.getLastEmail();
  const code = orchestrator.extractLoginCode(text);

  return {
    createdUser,
    id,
    code,
    wrongCode: code === "000000" ? "1" : "000000",
  };
}

function confirm(id: string, body: unknown) {
  return fetch(`${orchestrator.API_URL}/login-codes/${id}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

const INVALID_CODE = {
  status: 404,
  cookie: undefined,
  body: {
    name: "NotFoundError",
    message: "O código de acesso expirou ou não vale mais.",
    action: "Peça outro código para continuar.",
    status_code: 404,
  },
};

async function read(response: Response) {
  return {
    status: response.status,
    cookie: orchestrator.getSessionCookieObject(response),
    body: await response.json(),
  };
}

describe("POST /api/v1/login-codes/[login_code_id]", () => {
  describe("Usuário anônimo", () => {
    test("Com o código correto em pedidos simultâneos, cria uma única sessão", async () => {
      const { createdUser, id, code } = await createLoginCode();

      const responses = await Promise.all([
        confirm(id, { code }),
        confirm(id, { code }),
      ]);
      const response = responses.find(({ status }) => status === 201)!;
      expect(await read(responses.find((item) => item !== response)!)).toEqual(
        INVALID_CODE,
      );

      const responseBody = await response.json();
      expect(responseBody).toEqual({
        id: responseBody.id,
        user_id: createdUser.id,
        expires_at: responseBody.expires_at,
        created_at: responseBody.created_at,
        updated_at: responseBody.updated_at,
      });
      expect(uuidVersion(responseBody.id)).toBe(4);
      expect(Date.parse(responseBody.expires_at)).not.toBeNaN();
      expect(Date.parse(responseBody.created_at)).not.toBeNaN();
      expect(Date.parse(responseBody.updated_at)).not.toBeNaN();

      const lifetime =
        Date.parse(responseBody.expires_at) -
        Date.parse(responseBody.created_at);
      expect(session.EXPIRATION_IN_MILLISECONDS - lifetime).toBeLessThanOrEqual(
        100,
      );

      const sessionCookie = orchestrator.getSessionCookieObject(response);
      expect(sessionCookie!.value).toMatch(/^[0-9a-f]{96}$/);
      expect(sessionCookie).toEqual({
        name: "session_id",
        value: sessionCookie!.value,
        path: "/",
        httpOnly: true,
        sameSite: "lax",
        maxAge: session.EXPIRATION_IN_MILLISECONDS / 1000,
      });

      expect(await read(await confirm(id, { code }))).toEqual(INVALID_CODE);
    });

    test("Com o código correto depois de 5 errados", async () => {
      const { id, code, wrongCode } = await createLoginCode();

      for (let remaining = 4; remaining >= 0; remaining--) {
        const response = await confirm(id, { code: wrongCode });
        expect(response.status).toBe(400);
        expect(await response.json()).toEqual({
          name: "ValidationError",
          message: "Código incorreto.",
          action: remaining
            ? `Confira o e-mail e tente novamente. Tentativas restantes: ${remaining}.`
            : "Peça outro código para continuar.",
          status_code: 400,
        });
      }

      expect(await read(await confirm(id, { code }))).toEqual(INVALID_CODE);
    });

    test("Com o código vencido", async () => {
      const { id, code } = await createLoginCode();
      await database.query({
        text: `
          UPDATE
            login_codes
          SET
            expires_at = NOW()
          WHERE
            id = $1
        ;`,
        values: [id],
      });

      expect(await read(await confirm(id, { code }))).toEqual(INVALID_CODE);
    });

    test("Com um código anterior ao mais recente", async () => {
      const { createdUser, id, code } = await createLoginCode();
      await loginCode.send(createdUser);

      expect(await read(await confirm(id, { code }))).toEqual(INVALID_CODE);
    });

    test("Com o código de outra pessoa", async () => {
      const first = await createLoginCode();
      let second = await createLoginCode();
      while (second.code === first.code) {
        second = await createLoginCode();
      }

      const response = await confirm(first.id, { code: second.code });

      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "Código incorreto.",
        action: "Confira o e-mail e tente novamente. Tentativas restantes: 4.",
        status_code: 400,
      });
    });

    test("Com a senha alterada depois do envio", async () => {
      const { createdUser, id, code } = await createLoginCode();
      await user.setPassword(
        createdUser.id,
        "Outra-" + "Senha-" + "Segura-" + "123!!",
      );
      await session.expireAllByUserId(createdUser.id);

      expect(await read(await confirm(id, { code }))).toEqual(INVALID_CODE);
    });

    test("Com a conta banida depois do envio", async () => {
      const { createdUser, id, code } = await createLoginCode();
      await database.query({
        text: `
          UPDATE
            users
          SET
            banned_at = NOW()
          WHERE
            id = $1
        ;`,
        values: [createdUser.id],
      });

      const response = await confirm(id, { code });
      expect(response.status).toBe(403);
      expect(await response.json()).toEqual({
        name: "BannedUserError",
        message: "Esta conta foi banida e não pode acessar o sistema.",
        action:
          "Entre em contato com a administração do sistema caso acredite que isso seja um engano.",
        status_code: 403,
      });
    });

    test.each([[randomUUID()], ["nao-e-uuid"]])(
      "Com o identificador inexistente %s",
      async (id) => {
        expect(await read(await confirm(id, { code: "123456" }))).toEqual(
          INVALID_CODE,
        );
      },
    );

    test.each([
      [
        null,
        "O corpo da requisição deve ser um objeto JSON.",
        "Envie um objeto com o campo code.",
      ],
      [
        {},
        "O código de acesso é obrigatório.",
        "Informe o código recebido por e-mail.",
      ],
      [
        { code: "" },
        "O código de acesso é obrigatório.",
        "Informe o código recebido por e-mail.",
      ],
      [
        { code: 123456 },
        "O código de acesso é obrigatório.",
        "Informe o código recebido por e-mail.",
      ],
    ])("Com o corpo inválido %j", async (body, message, action) => {
      const response = await confirm(randomUUID(), body);
      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({
        name: "ValidationError",
        message,
        action,
        status_code: 400,
      });
    });
  });
});
