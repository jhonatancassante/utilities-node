import { jest } from "@jest/globals";

import type { StatusSummary } from "@/models/status.ts";
import orchestrator from "@/tests/orchestrator.ts";
import database from "@/infra/database.ts";
import session from "@/models/session.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

// Até 5 conexões do servidor e 5 deste processo de testes (infra/database.ts).
function expectPooledConnections(responseBody: StatusSummary) {
  const { opened_connections } = responseBody.dependencies.database;
  expect(opened_connections).toBeGreaterThanOrEqual(1);
  expect(opened_connections).toBeLessThanOrEqual(10);
}

describe("GET /api/v1/status", () => {
  describe("Usuário anônimo", () => {
    test("Obtendo o status atual do sistema", async () => {
      const response = await fetch(`${orchestrator.API_URL}/status`);
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      const parsedUpdatedAt = new Date(responseBody.updated_at).toISOString();
      expect(parsedUpdatedAt).toEqual(responseBody.updated_at);

      expect(responseBody.dependencies.database.max_connections).toEqual(100);
      expectPooledConnections(responseBody);
      expect(responseBody.dependencies.database).not.toHaveProperty("version");
    });

    test("Sem permitir o armazenamento da resposta em cache", async () => {
      const response = await fetch(`${orchestrator.API_URL}/status`);

      expect(response.headers.get("Cache-Control")).toBe("no-store");
    });
  });

  describe("Usuário padrão", () => {
    test("Obtendo o status atual do sistema", async () => {
      const createdUser = await orchestrator.createUser();
      await orchestrator.activateUser(createdUser);
      const sessionObject = await orchestrator.createSession(createdUser);

      const response = await fetch(`${orchestrator.API_URL}/status`, {
        headers: {
          Cookie: `session_id=${sessionObject.token}`,
        },
      });
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      const parsedUpdatedAt = new Date(responseBody.updated_at).toISOString();
      expect(parsedUpdatedAt).toEqual(responseBody.updated_at);

      expect(responseBody.dependencies.database.max_connections).toEqual(100);
      expectPooledConnections(responseBody);
      expect(responseBody.dependencies.database).not.toHaveProperty("version");
    });

    test("Com uma sessão expirada", async () => {
      const createdUser = await orchestrator.createUser();
      await orchestrator.activateUser(createdUser);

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

      const response = await fetch(`${orchestrator.API_URL}/status`, {
        headers: {
          Cookie: `session_id=${sessionObject.token}`,
        },
      });
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      const parsedUpdatedAt = new Date(responseBody.updated_at).toISOString();
      expect(parsedUpdatedAt).toEqual(responseBody.updated_at);

      expect(responseBody.dependencies.database.max_connections).toEqual(100);
      expectPooledConnections(responseBody);
      expect(responseBody.dependencies.database).not.toHaveProperty("version");
    });
  });

  describe("Usuário privilegiado", () => {
    test("Obtendo o status atual do sistema", async () => {
      const createdUser = await orchestrator.createUser();
      await orchestrator.activateUser(createdUser);
      const sessionObject = await orchestrator.createSession(createdUser);
      await orchestrator.addFeaturesToUser(createdUser, [
        "read:status",
        "read:status:all",
      ]);

      const response = await fetch(`${orchestrator.API_URL}/status`, {
        headers: {
          Cookie: `session_id=${sessionObject.token}`,
        },
      });
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      const parsedUpdatedAt = new Date(responseBody.updated_at).toISOString();
      expect(parsedUpdatedAt).toEqual(responseBody.updated_at);

      expect(responseBody.dependencies.database.max_connections).toEqual(100);
      expectPooledConnections(responseBody);
      const versionResult = await database.query("SHOW server_version;");
      expect(responseBody.dependencies.database.version).toEqual(
        versionResult.rows[0]!.server_version,
      );
    });

    test("Com uma sessão expirada", async () => {
      const createdUser = await orchestrator.createUser();
      await orchestrator.activateUser(createdUser);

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

      await orchestrator.addFeaturesToUser(createdUser, [
        "read:status",
        "read:status:all",
      ]);

      const response = await fetch(`${orchestrator.API_URL}/status`, {
        headers: {
          Cookie: `session_id=${sessionObject.token}`,
        },
      });
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      const parsedUpdatedAt = new Date(responseBody.updated_at).toISOString();
      expect(parsedUpdatedAt).toEqual(responseBody.updated_at);

      expect(responseBody.dependencies.database.max_connections).toEqual(100);
      expectPooledConnections(responseBody);
      // Sem sessão válida, a resposta é a de um anônimo.
      expect(responseBody.dependencies.database).not.toHaveProperty("version");
    });
  });
});
