import { jest } from "@jest/globals";
import { version as uuidVersion } from "uuid";

import type { UserRow } from "@/models/user.ts";
import orchestrator from "@/tests/orchestrator.ts";
import database from "@/infra/database.ts";
import session from "@/models/session.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
  await orchestrator.deleteAllEmail();
});

async function readLoginCode(response: Response, createdUser: UserRow) {
  const body = await response.json();
  const sessions = await database.query({
    text: `
      SELECT
        1
      FROM
        sessions
      WHERE
        user_id = $1
        AND expires_at > NOW()
    ;`,
    values: [createdUser.id],
  });
  const { recipients, text } = await orchestrator.getLastEmail();

  return {
    status: response.status,
    fields: Object.keys(body),
    idVersion: uuidVersion(body.login_code_id),
    minutes: Math.round((Date.parse(body.expires_at) - Date.now()) / 60000),
    validSessions: sessions.rowCount,
    hasSessionCookie:
      (orchestrator.getSessionCookieObject(response)?.value ?? "invalid") !==
      "invalid",
    recipients,
    hasCode: /^\d{6}$/.test(orchestrator.extractLoginCode(text)!),
  };
}

// A senha certa só libera o envio do código: nenhuma sessão é criada ainda.
function sentTo(createdUser: UserRow) {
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
  const validPassword = "Senha-De-" + "Teste-" + "Segura-" + "123!!";
  const incorrectPassword = "senha-" + "incorreta";

  describe("Usuário anônimo", () => {
    test("Com o email incorreto mas com a senha correta", async () => {
      await orchestrator.createUser({
        password: validPassword,
      });

      const response = await fetch(`${orchestrator.API_URL}/sessions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: "email@errado.com.br",
          password: validPassword,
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
          password: incorrectPassword,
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

    test.each([
      ["sem corpo", undefined],
      ["objeto vazio", {}],
      ["null", null],
      ["array", []],
      ["texto", "texto"],
      ["número", 123],
      ["email ausente", { password: validPassword }],
      ["senha ausente", { email: "jhow@example.com" }],
      ["email que não é string", { email: 123, password: validPassword }],
      ["senha que não é string", { email: "jhow@example.com", password: 123 }],
      ["email vazio", { email: "   ", password: validPassword }],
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
        message: "E-mail e senha são obrigatórios para fazer login.",
        action:
          "Verifique se você enviou os campos corretamente e tente novamente.",
        status_code: 400,
      });
    });

    test("Com o email e a senha corretos", async () => {
      const newUser = await orchestrator.createUser({
        email: "email.e.senha@correto.com.br",
        password: validPassword,
      });

      await orchestrator.activateUser(newUser);

      const response = await fetch(`${orchestrator.API_URL}/sessions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: "  email.e.senha@correto.com.br  ",
          password: validPassword,
        }),
      });
      expect(await readLoginCode(response, newUser)).toEqual(sentTo(newUser));
    });

    test("Com a conta ainda não ativada", async () => {
      const newUser = await orchestrator.createUser({
        password: validPassword,
      });

      const response = await fetch(`${orchestrator.API_URL}/sessions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: newUser.email, password: validPassword }),
      });
      expect(response.status).toBe(403);
      expect(await response.json()).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para fazer login.",
        action: "Contate o suporte caso você acredite que isso é um erro.",
        status_code: 403,
      });
    });

    test("Com a conta suspensa, que recebe o prazo no horário de Brasília", async () => {
      const newUser = await orchestrator.createUser({
        password: validPassword,
      });
      await orchestrator.activateUser(newUser);
      await database.query({
        text: `
          UPDATE
            users
          SET
            timeout_until = '2999-01-01T01:30:00.000Z'
          WHERE
            id = $1
        ;`,
        values: [newUser.id],
      });

      const response = await fetch(`${orchestrator.API_URL}/sessions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: newUser.email, password: validPassword }),
      });
      expect(response.status).toBe(403);
      expect(await response.json()).toEqual({
        name: "TimedOutUserError",
        message: "Esta conta está suspensa até 31/12/2998, 22:30:00.",
        action:
          "Aguarde o término do prazo de suspensão ou entre em contato com a administração.",
        status_code: 403,
      });
    });

    test("Com a conta banida e a senha incorreta, sem revelar o banimento", async () => {
      const newUser = await orchestrator.createUser();
      await orchestrator.banUser(newUser);

      const response = await fetch(`${orchestrator.API_URL}/sessions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: newUser.email,
          password: incorrectPassword,
        }),
      });
      expect(response.status).toBe(401);
      expect(await response.json()).toEqual({
        name: "UnauthorizedError",
        message: "Não foi possível autenticar seu usuário no sistema.",
        action:
          "Verifique se digitou o e-mail e a senha corretamente e tente novamente.",
        status_code: 401,
      });
    });

    test("Com o email sem ser um texto", async () => {
      const response = await fetch(`${orchestrator.API_URL}/sessions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: { toString: "x" }, password: "x" }),
      });
      expect(response.status).toBe(400);

      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "E-mail e senha são obrigatórios para fazer login.",
        action:
          "Verifique se você enviou os campos corretamente e tente novamente.",
        status_code: 400,
      });
    });

    test("Com muitas tentativas para o mesmo email", async () => {
      const createdUser = await orchestrator.createUser();
      const tryToLogin = (email: string) =>
        fetch(`${orchestrator.API_URL}/sessions`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password: incorrectPassword }),
        });

      for (let attempt = 1; attempt <= 10; attempt++) {
        expect((await tryToLogin(createdUser.email)).status).toBe(401);
      }

      const blocked = await tryToLogin(createdUser.email.toUpperCase());
      expect(blocked.status).toBe(429);
      expect(await blocked.json()).toEqual({
        name: "QuotaExceededError",
        message: "Muitas tentativas em pouco tempo.",
        action: expect.stringMatching(
          /^Aguarde \d+ minuto\(s\) e tente novamente\.$/,
        ),
        status_code: 429,
      });
      expect(Number(blocked.headers.get("Retry-After"))).toBeGreaterThan(0);

      // Outro email no mesmo IP continua podendo tentar.
      expect((await tryToLogin("outro@example.com")).status).toBe(401);
    });

    test("Com um cookie `session_id` expirado e credenciais corretas", async () => {
      const newUser = await orchestrator.createUser({
        password: validPassword,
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
          password: validPassword,
        }),
      });
      expect(await readLoginCode(response, newUser)).toEqual(sentTo(newUser));
    });

    test("Com um cookie `session_id` inexistente e credenciais corretas", async () => {
      const newUser = await orchestrator.createUser({
        password: validPassword,
      });
      await orchestrator.activateUser(newUser);

      const response = await fetch(`${orchestrator.API_URL}/sessions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${"0".repeat(96)}`,
        },
        body: JSON.stringify({
          email: newUser.email,
          password: validPassword,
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
          password: incorrectPassword,
        }),
      });
      expect(response.status).toBe(401);

      expect(await response.json()).toEqual({
        name: "UnauthorizedError",
        message: "Não foi possível autenticar seu usuário no sistema.",
        action:
          "Verifique se digitou o e-mail e a senha corretamente e tente novamente.",
        status_code: 401,
      });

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
