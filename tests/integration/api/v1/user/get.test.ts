import { jest } from "@jest/globals";
import { version as uuidVersion } from "uuid";

import orchestrator from "@/tests/orchestrator.ts";
import session from "@/models/session.ts";
import { DEFAULT_ROLE_ID, ACTIVE_USER_FEATURES } from "@/configs/features.ts";

const DEFAULT_ROLE = {
  id: DEFAULT_ROLE_ID,
  name: "Usuário",
  features: ACTIVE_USER_FEATURES,
  level: 1,
  can_edit_same_level: false,
};

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/v1/user", () => {
  describe("Usuário anônimo", () => {
    test("Recuperando o endpoint", async () => {
      const response = await fetch(`${orchestrator.API_URL}/user`);
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action: 'Verifique se o seu usuário possui a feature "read:session".',
        status_code: 403,
      });
    });

    test("Com uma sessão inexistente", async () => {
      const nonexistentToken =
        "EsseToken" + "NaoExiste" + "EhApenasUm" + "PlaceHolder";

      const response = await fetch(`${orchestrator.API_URL}/user`, {
        headers: {
          Cookie: `session_id=${nonexistentToken}`,
        },
      });
      expect(response.status).toBe(401);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "UnauthorizedError",
        message: "Usuário não possui sessão ativa.",
        action: "Verifique se este usuário está logado e tente novamente.",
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

  describe("Usuário padrão", () => {
    test("Com uma sessão válida", async () => {
      const createdUser = await orchestrator.createUser({
        username: "UsuarioComSessaoValida",
      });

      const activatedUser = await orchestrator.activateUser(createdUser);

      const sessionObject = await orchestrator.createSession(activatedUser);

      const response = await fetch(`${orchestrator.API_URL}/user`, {
        headers: {
          Cookie: `session_id=${sessionObject.token}`,
        },
      });
      expect(response.status).toBe(200);

      const cacheControl = response.headers.get("Cache-Control");
      expect(cacheControl).toBe(
        "no-store, no-cache, max-age=0, must-revalidate",
      );

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        id: activatedUser.id,
        username: "UsuarioComSessaoValida",
        name: activatedUser.name,
        email: activatedUser.email,
        features: ACTIVE_USER_FEATURES,
        role: DEFAULT_ROLE,
        privileged_features: [],
        created_at: activatedUser.created_at.toISOString(),
        updated_at: activatedUser.updated_at.toISOString(),
      });

      expect(uuidVersion(responseBody.id)).toBe(4);
      expect(Date.parse(responseBody.created_at)).not.toBeNaN();
      expect(Date.parse(responseBody.updated_at)).not.toBeNaN();

      //Sessions assertions
      const renewedSessionObject = await session.findOneValidByToken(
        sessionObject.token,
      );

      expect(
        renewedSessionObject.expires_at > sessionObject.expires_at,
      ).toEqual(true);
      expect(
        renewedSessionObject.updated_at > sessionObject.updated_at,
      ).toEqual(true);

      //Cookies assertions
      const sessionCookie = orchestrator.getSessionCookieObject(response);

      expect(sessionCookie).toEqual({
        name: "session_id",
        value: sessionObject.token,
        path: "/",
        httpOnly: true,
        sameSite: "lax",
        maxAge: session.EXPIRATION_IN_MILLISECONDS / 1000,
      });
    });

    test("Com uma sessão expirada", async () => {
      const createdUser = await orchestrator.createUser();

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

      const sessionObject = await orchestrator.createSession(createdUser);

      jest.useRealTimers();

      const response = await fetch(`${orchestrator.API_URL}/user`, {
        headers: {
          Cookie: `session_id=${sessionObject.token}`,
        },
      });
      expect(response.status).toBe(401);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "UnauthorizedError",
        message: "Usuário não possui sessão ativa.",
        action: "Verifique se este usuário está logado e tente novamente.",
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

    test("Com uma sessão válida na metade da validade", async () => {
      const createdUser = await orchestrator.createUser();

      const activatedUser = await orchestrator.activateUser(createdUser);

      jest.useFakeTimers({
        now: new Date(Date.now() - session.EXPIRATION_IN_MILLISECONDS / 2),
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

      const sessionObject = await orchestrator.createSession(activatedUser);

      jest.useRealTimers();

      const response = await fetch(`${orchestrator.API_URL}/user`, {
        headers: {
          Cookie: `session_id=${sessionObject.token}`,
        },
      });
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        id: activatedUser.id,
        username: activatedUser.username,
        name: activatedUser.name,
        email: activatedUser.email,
        features: ACTIVE_USER_FEATURES,
        role: DEFAULT_ROLE,
        privileged_features: [],
        created_at: activatedUser.created_at.toISOString(),
        updated_at: activatedUser.updated_at.toISOString(),
      });

      expect(uuidVersion(responseBody.id)).toBe(4);
      expect(Date.parse(responseBody.created_at)).not.toBeNaN();
      expect(Date.parse(responseBody.updated_at)).not.toBeNaN();

      //Sessions assertions
      const renewedSessionObject = await session.findOneValidByToken(
        sessionObject.token,
      );

      expect(
        renewedSessionObject.expires_at > sessionObject.expires_at,
      ).toEqual(true);
      expect(
        renewedSessionObject.updated_at > sessionObject.updated_at,
      ).toEqual(true);

      //Cookies assertions
      const sessionCookie = orchestrator.getSessionCookieObject(response);

      expect(sessionCookie).toEqual({
        name: "session_id",
        value: sessionObject.token,
        path: "/",
        httpOnly: true,
        sameSite: "lax",
        maxAge: session.EXPIRATION_IN_MILLISECONDS / 1000,
      });

      const oldExpiresAt = new Date(sessionObject.expires_at);
      const expiresAt = new Date(renewedSessionObject.expires_at);

      expect(expiresAt > oldExpiresAt).toBe(true);

      const actualLifetimeInMilliseconds =
        expiresAt.getTime() - oldExpiresAt.getTime();

      const lifetimeDifferenceInMilliseconds =
        session.EXPIRATION_IN_MILLISECONDS / 2 - actualLifetimeInMilliseconds;

      expect(lifetimeDifferenceInMilliseconds).toBeLessThanOrEqual(100);
    });
  });
});
