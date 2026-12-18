import { jest } from "@jest/globals";

import orchestrator from "tests/orchestrator.js";
import user from "@/models/user.js";
import session from "@/models/session.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

function getFutureTimeout() {
  jest.useFakeTimers({ now: new Date("2099-01-01T00:00:00.908Z") });
  const timeoutUntil = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  jest.useRealTimers();
  return timeoutUntil;
}

function adminUserTimeoutUrl(username) {
  return (
    orchestrator.API_URL +
    "/admin/users/" +
    encodeURIComponent(username) +
    "/timeout"
  );
}

async function createStatusManagerSession() {
  const statusManager = await orchestrator.createUser();
  await orchestrator.activateUser(statusManager);
  await orchestrator.addFeaturesToUser(statusManager, [
    "update:user:status",
    "read:user:others",
  ]);
  const sessionObject = await orchestrator.createSession(statusManager);
  return { statusManager, sessionObject };
}

describe("DELETE /api/v1/admin/users/[username]/timeout", () => {
  describe("Usuário anônimo", () => {
    test("exige as permissões de gerenciamento de status e leitura administrativa", async () => {
      const targetUser = await orchestrator.createUser();
      const response = await fetch(adminUserTimeoutUrl(targetUser.username), {
        method: "DELETE",
      });

      expect(response.status).toBe(403);
    });
  });

  describe("Usuário com permissão", () => {
    test("remove timeout e não reativa sessões encerradas", async () => {
      const { sessionObject } = await createStatusManagerSession();
      const targetUser = await orchestrator.createUser({
        password: "Senha_Padrao_V@l1d@_1234",
      });
      await orchestrator.activateUser(targetUser);
      const targetSession = await orchestrator.createSession(targetUser);

      const applyResponse = await fetch(
        adminUserTimeoutUrl(targetUser.username),
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: "session_id=" + sessionObject.token,
          },
          body: JSON.stringify({
            timeout_until: getFutureTimeout(),
          }),
        },
      );
      expect(applyResponse.status).toBe(200);

      const removeResponse = await fetch(
        adminUserTimeoutUrl(targetUser.username),
        {
          method: "DELETE",
          headers: { Cookie: "session_id=" + sessionObject.token },
        },
      );

      expect(removeResponse.status).toBe(200);
      expect((await removeResponse.json()).timeout_until).toBeNull();
      expect((await user.findOneById(targetUser.id)).timeout_until).toBeNull();

      await expect(
        session.findOneValidByToken(targetSession.token),
      ).rejects.toThrow("Usuário não possui sessão ativa.");

      const loginResponse = await fetch(orchestrator.API_URL + "/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: targetUser.email,
          password: "Senha_Padrao_V@l1d@_1234",
        }),
      });
      expect(loginResponse.status).toBe(201);
    });
  });
});
