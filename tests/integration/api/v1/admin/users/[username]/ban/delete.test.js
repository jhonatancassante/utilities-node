import orchestrator from "tests/orchestrator.js";
import user from "@/models/user.js";
import feature from "@/models/feature.js";
import session from "@/models/session.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

function adminUserUrl(username) {
  return orchestrator.API_URL + "/admin/users/" + username;
}

function adminUserBanUrl(username) {
  return adminUserUrl(username) + "/ban";
}

async function createPrivilegedSession() {
  const protectedFeatures = (await feature.findAll())
    .filter((item) => item.is_protected)
    .map((item) => item.name);
  const privilegedUser = await orchestrator.createUser();
  await orchestrator.activateUser(privilegedUser);
  await orchestrator.addFeaturesToUser(privilegedUser, [
    ...protectedFeatures,
    "create:user",
    "read:session",
    "read:audit",
    "update:user:status",
  ]);
  const sessionObject = await orchestrator.createSession(privilegedUser);
  return { privilegedUser, sessionObject };
}

async function createLegacyAdminSession() {
  const legacyAdmin = await orchestrator.createUser();
  await orchestrator.activateUser(legacyAdmin);
  await orchestrator.addFeaturesToUser(legacyAdmin, [
    "update:user:others",
    "read:user:others",
  ]);
  const sessionObject = await orchestrator.createSession(legacyAdmin);
  return { legacyAdmin, sessionObject };
}

async function createStandardSession() {
  const standardUser = await orchestrator.createUser();
  await orchestrator.activateUser(standardUser);
  const sessionObject = await orchestrator.createSession(standardUser);
  return { standardUser, sessionObject };
}

describe("DELETE /api/v1/admin/users/[username]/ban", () => {
  describe("Usuário anônimo", () => {
    test("Tentando desbanir outro usuário", async () => {
      const targetUser = await orchestrator.createUser();

      const response = await fetch(adminUserBanUrl(targetUser.username), {
        method: "DELETE",
      });

      expect(response.status).toBe(403);
    });
  });

  describe("Usuário padrão", () => {
    test("Tentando desbanir outro usuário sem permissões administrativas", async () => {
      const { sessionObject } = await createStandardSession();
      const targetUser = await orchestrator.createUser();

      const response = await fetch(adminUserBanUrl(targetUser.username), {
        method: "DELETE",
        headers: { Cookie: "session_id=" + sessionObject.token },
      });

      expect(response.status).toBe(403);
    });
  });

  describe("Permissão específica de status", () => {
    test("Não permite desbanir usando apenas update:user:others", async () => {
      const { sessionObject } = await createLegacyAdminSession();
      const targetUser = await orchestrator.createUser();
      await user.setBanStatus(targetUser.username, true);

      const response = await fetch(adminUserBanUrl(targetUser.username), {
        method: "DELETE",
        headers: { Cookie: "session_id=" + sessionObject.token },
      });

      expect(response.status).toBe(403);
      expect(
        Date.parse((await user.findOneById(targetUser.id)).banned_at),
      ).not.toBeNaN();
    });
  });

  describe("Usuário privilegiado", () => {
    test("Desbanindo outro usuário sem reativar sessões anteriores", async () => {
      const { privilegedUser, sessionObject } = await createPrivilegedSession();
      const targetUser = await orchestrator.createUser({
        password: "Senha_Padrao_V@l1d@_1234",
      });
      await orchestrator.activateUser(targetUser);
      const targetSessions = await Promise.all([
        orchestrator.createSession(targetUser),
        orchestrator.createSession(targetUser),
      ]);

      await user.setBanStatus(targetUser.username, true, privilegedUser.id);

      const response = await fetch(adminUserBanUrl(targetUser.username), {
        method: "DELETE",
        headers: { Cookie: "session_id=" + sessionObject.token },
      });

      expect(response.status).toBe(200);
      const unbannedUser = await response.json();
      expect(unbannedUser.banned_at).toBeNull();

      const persistedUnbannedUser = await user.findOneById(targetUser.id);
      expect(persistedUnbannedUser.banned_at).toBeNull();

      for (const targetSession of targetSessions) {
        await expect(
          session.findOneValidByToken(targetSession.token),
        ).rejects.toThrow("Usuário não possui sessão ativa.");
      }

      const historyResponse = await fetch(
        orchestrator.API_URL + "/admin/audit/banned",
        { headers: { Cookie: "session_id=" + sessionObject.token } },
      );
      expect(historyResponse.status).toBe(200);
      const { records: history } = await historyResponse.json();
      expect(
        history
          .filter((event) => event.user_id === targetUser.id)
          .map((event) => event.action),
      ).toEqual(["unban", "ban"]);
      expect(
        history
          .filter((event) => event.user_id === targetUser.id)
          .every((event) => event.actor_user_id === privilegedUser.id),
      ).toBe(true);

      const loginResponse = await fetch(orchestrator.API_URL + "/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: targetUser.email,
          password: "Senha_Padrao_V@l1d@_1234",
        }),
      });
      expect(loginResponse.status).toBe(202);
    });
  });
});
