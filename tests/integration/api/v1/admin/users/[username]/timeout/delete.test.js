import orchestrator from "tests/orchestrator.js";
import user from "@/models/user.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

const defaultPassword = "Senha_" + "Padrao_" + "V@l1d@" + "_1234";
const timeoutUntil = "2099-01-01T01:00:00.908Z";

describe("DELETE /api/v1/admin/users/[username]/timeout", () => {
  describe("Usuário anônimo", () => {
    test("Removendo a suspensão de outro usuário", async () => {
      const targetUser = await orchestrator.createUser();

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}/timeout`,
        { method: "DELETE" },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "update:user:status".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Com apenas a feature de editar outros usuários", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:user:others",
        "read:user:others",
      ]);
      const targetUser = await orchestrator.createUser();
      await user.setTimeoutStatus(targetUser.username, timeoutUntil);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}/timeout`,
        {
          method: "DELETE",
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "update:user:status".',
        status_code: 403,
      });
      expect(
        (await user.findOneById(targetUser.id)).timeout_until.toISOString(),
      ).toBe(timeoutUntil);
    });

    test("Removendo a suspensão de outro usuário sem reativar as sessões encerradas", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:user:status",
      ]);
      const targetUser = await orchestrator.createUser({
        password: defaultPassword,
      });
      await orchestrator.activateUser(targetUser);
      const targetSession = await orchestrator.createSession(targetUser);
      await user.setTimeoutStatus(targetUser.username, timeoutUntil);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}/timeout`,
        {
          method: "DELETE",
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(200);
      expect(await response.json()).toMatchObject({
        id: targetUser.id,
        timeout_until: null,
      });
      expect((await user.findOneById(targetUser.id)).timeout_until).toBeNull();

      const sessionResponse = await fetch(`${orchestrator.API_URL}/user`, {
        headers: { Cookie: `session_id=${targetSession.token}` },
      });
      expect(sessionResponse.status).toBe(401);

      const loginResponse = await fetch(`${orchestrator.API_URL}/sessions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: targetUser.email,
          password: defaultPassword,
        }),
      });
      expect(loginResponse.status).toBe(202);
    });
  });
});
