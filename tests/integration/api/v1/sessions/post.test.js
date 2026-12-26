import { jest } from "@jest/globals";
import { version as uuidVersion } from "uuid";

import orchestrator from "tests/orchestrator.js";
import database from "@/infra/database.js";
import loginCode from "@/models/login-code.js";
import session from "@/models/session.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
  await orchestrator.deleteAllEmail();
});

async function readLoginCode(response, createdUser) {
  const body = await response.json();
  const sessions = await database.query({
    text: "SELECT 1 FROM sessions WHERE user_id = $1 AND expires_at > NOW();",
    values: [createdUser.id],
  });
  const { recipients, text } = await orchestrator.getLastEmail();

  return {
    status: response.status,
    fields: Object.keys(body),
    idVersion: uuidVersion(body.login_code_id),
    minutes: Math.round((new Date(body.expires_at) - Date.now()) / 60000),
    validSessions: sessions.rowCount,
    hasSessionCookie:
      (orchestrator.getSessionCookieObject(response)?.value ?? "invalid") !==
      "invalid",
    recipients,
    hasCode: /^\d{6}$/.test(orchestrator.extractLoginCode(text)),
  };
}

// A senha certa só libera o envio do código: nenhuma sessão é criada ainda.
function sentTo(createdUser) {
  return {
    status: 202,
    fields: ["login_code_id", "expires_at"],
    idVersion: 4,
    minutes: 10,
    validSessions: 0,
    hasSessionCookie: false,
    recipients: [`<${createdUser.email}>`],
    hasCode: true,
  };
}

describe("POST /api/v1/sessions", () => {
  describe("Usuário anônimo", () => {
    test("Com o email incorreto mas com a senha correta", async () => {
      await orchestrator.createUser({
        password: "Senha-De-Teste-Segura-123!!",
      });

      const response = await fetch(`${orchestrator.API_URL}/sessions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: "email@errado.com.br",
          password: "Senha-De-Teste-Segura-123!!",
        }),
      });
      expect(response.status).toBe(401);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "UnauthorizedError",
        message: "Não foi possível autenticar seu usuário no sistema.",
        action:
          "Verifique se digitou o e-mail e a senha corretamente e tente novamente.",
        status_code: 401,
      });
    });

    test("Com a senha incorreta mas com o email correto", async () => {
      await orchestrator.createUser({
        email: "email@correto.com.br",
      });

      const response = await fetch(`${orchestrator.API_URL}/sessions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: "email@correto.com.br",
          password: "senha-incorreta",
        }),
      });
      expect(response.status).toBe(401);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "UnauthorizedError",
        message: "Não foi possível autenticar seu usuário no sistema.",
        action:
          "Verifique se digitou o e-mail e a senha corretamente e tente novamente.",
        status_code: 401,
      });
    });

    test("Com o email e a senha incorretos", async () => {
      await orchestrator.createUser();

      const response = await fetch(`${orchestrator.API_URL}/sessions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: "email@incorreto.com.br",
          password: "senha-incorreta",
        }),
      });
      expect(response.status).toBe(401);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "UnauthorizedError",
        message: "Não foi possível autenticar seu usuário no sistema.",
        action:
          "Verifique se digitou o e-mail e a senha corretamente e tente novamente.",
        status_code: 401,
      });
    });

    test("Com corpo vazio", async () => {
      const response = await fetch(`${orchestrator.API_URL}/sessions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      });
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "Email e senha são obrigatórios para fazer login.",
        action:
          "Verifique se você enviou os campos corretamente e tente novamente.",
        status_code: 400,
      });
    });

    test.each([
      ["sem corpo", undefined],
      ["null", null],
      ["array", []],
      ["texto", "texto"],
      ["número", 123],
      ["email ausente", { password: "Senha-De-Teste-123!!" }],
      ["senha ausente", { email: "jhow@example.com" }],
      [
        "email que não é string",
        { email: 123, password: "Senha-De-Teste-123!!" },
      ],
      ["senha que não é string", { email: "jhow@example.com", password: 123 }],
      ["email vazio", { email: "   ", password: "Senha-De-Teste-123!!" }],
      ["senha vazia", { email: "jhow@example.com", password: "" }],
    ])("Com corpo inválido (%s)", async (_, body) => {
      const response = await fetch(`${orchestrator.API_URL}/sessions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "Email e senha são obrigatórios para fazer login.",
        action:
          "Verifique se você enviou os campos corretamente e tente novamente.",
        status_code: 400,
      });
    });

    test("Com o email e a senha corretos", async () => {
      const newUser = await orchestrator.createUser({
        email: "email.e.senha@correto.com.br",
        password: "Email.E.Senha12!!",
      });

      await orchestrator.activateUser(newUser);

      const response = await fetch(`${orchestrator.API_URL}/sessions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: "  email.e.senha@correto.com.br  ",
          password: "Email.E.Senha12!!",
        }),
      });
      expect(await readLoginCode(response, newUser)).toEqual(sentTo(newUser));
    });

    test("Com muitas tentativas para o mesmo email", async () => {
      const createdUser = await orchestrator.createUser();
      const tryToLogin = (email) =>
        fetch(`${orchestrator.API_URL}/sessions`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password: "Senha-Errada-1!" }),
        });

      for (let attempt = 1; attempt <= 10; attempt++) {
        expect((await tryToLogin(createdUser.email)).status).toBe(401);
      }

      const blocked = await tryToLogin(createdUser.email.toUpperCase());
      expect(blocked.status).toBe(429);
      expect(Number(blocked.headers.get("Retry-After"))).toBeGreaterThan(0);

      // Outro email no mesmo IP continua podendo tentar.
      expect((await tryToLogin("outro@example.com")).status).toBe(401);
    });

    test("Com muitos códigos pedidos para a mesma conta", async () => {
      const newUser = await orchestrator.createUser();
      await orchestrator.activateUser(newUser);

      for (let request = 1; request <= 10; request++) {
        await loginCode.send(newUser);
      }

      await expect(loginCode.send(newUser)).rejects.toMatchObject({
        name: "QuotaExceededError",
      });
    });

    test("Antes da migration que cria a tabela, entra só com a senha", async () => {
      const newUser = await orchestrator.createUser({
        password: "Email.E.Senha12!!",
      });
      await orchestrator.activateUser(newUser);
      await database.query(
        "ALTER TABLE login_codes RENAME TO login_codes_off;",
      );

      try {
        const response = await fetch(`${orchestrator.API_URL}/sessions`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: newUser.email,
            password: "Email.E.Senha12!!",
          }),
        });

        expect(response.status).toBe(201);
        expect(orchestrator.getSessionCookieObject(response).value).toMatch(
          /^[0-9a-f]{96}$/,
        );
      } finally {
        await database.query(
          "ALTER TABLE login_codes_off RENAME TO login_codes;",
        );
      }
    });

    test("Com um cookie `session_id` expirado e credenciais corretas", async () => {
      const newUser = await orchestrator.createUser({
        password: "Email.E.Senha12!!",
      });
      await orchestrator.activateUser(newUser);

      jest.useFakeTimers({
        now: new Date(Date.now() - session.EXPIRATION_IN_MILLISECONDS),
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

      const oldSession = await orchestrator.createSession(newUser);

      jest.useRealTimers();

      const response = await fetch(`${orchestrator.API_URL}/sessions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${oldSession.token}`,
        },
        body: JSON.stringify({
          email: newUser.email,
          password: "Email.E.Senha12!!",
        }),
      });
      expect(await readLoginCode(response, newUser)).toEqual(sentTo(newUser));
    });

    test("Com um cookie `session_id` inexistente e credenciais corretas", async () => {
      const newUser = await orchestrator.createUser({
        password: "Email.E.Senha12!!",
      });
      await orchestrator.activateUser(newUser);

      const response = await fetch(`${orchestrator.API_URL}/sessions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: "0".repeat(96),
        },
        body: JSON.stringify({
          email: newUser.email,
          password: "Email.E.Senha12!!",
        }),
      });
      expect(await readLoginCode(response, newUser)).toEqual(sentTo(newUser));
    });

    test("Com um cookie `session_id` expirado e credenciais incorretas", async () => {
      const newUser = await orchestrator.createUser({
        email: "cookie.expirado@incorreto.com.br",
      });
      await orchestrator.activateUser(newUser);

      jest.useFakeTimers({
        now: new Date(Date.now() - session.EXPIRATION_IN_MILLISECONDS),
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

      const oldSession = await orchestrator.createSession(newUser);

      jest.useRealTimers();

      const response = await fetch(`${orchestrator.API_URL}/sessions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${oldSession.token}`,
        },
        body: JSON.stringify({
          email: newUser.email,
          password: "senha-incorreta",
        }),
      });
      expect(response.status).toBe(401);

      const responseBody = await response.json();
      expect(responseBody.message).toBe(
        "Não foi possível autenticar seu usuário no sistema.",
      );

      const sessionCookie = orchestrator.getSessionCookieObject(response);
      expect(sessionCookie).toEqual({
        name: "session_id",
        value: "invalid",
        maxAge: -1,
        httpOnly: true,
        path: "/",
        sameSite: "lax",
      });
    });
  });
});
