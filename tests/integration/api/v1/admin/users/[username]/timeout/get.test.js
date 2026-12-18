import orchestrator from "tests/orchestrator.js";
import user from "@/models/user.js";
import feature from "@/models/feature.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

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

describe("GET /api/v1/admin/users/[username]/timeout", () => {
  describe("Usuário com permissão", () => {
    test("permite abrir o modal quando o usuário pode receber suspensão", async () => {
      const { sessionObject } = await createStatusManagerSession();
      const targetUser = await orchestrator.createUser();

      const response = await fetch(adminUserTimeoutUrl(targetUser.username), {
        headers: { Cookie: "session_id=" + sessionObject.token },
      });

      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ allowed: true });
    });

    test("impede abrir o modal para o último administrador com permissões protegidas", async () => {
      const { statusManager, sessionObject } =
        await createStatusManagerSession();
      const protectedFeatures = (await feature.findAll())
        .filter((item) => item.is_protected)
        .map((item) => item.name);
      expect(protectedFeatures.length).toBeGreaterThan(0);
      const statusManagerData = await user.findOneById(statusManager.id);
      expect(statusManagerData.features).not.toEqual(
        expect.arrayContaining(protectedFeatures),
      );
      const lastPrivilegedUser = await orchestrator.createUser();
      await orchestrator.addFeaturesToUser(
        lastPrivilegedUser,
        protectedFeatures,
      );

      const response = await fetch(
        adminUserTimeoutUrl(lastPrivilegedUser.username),
        { headers: { Cookie: "session_id=" + sessionObject.token } },
      );

      expect(response.status).toBe(409);
      expect(await response.json()).toMatchObject({
        name: "ConflictError",
      });

      // Evita que este administrador afete os testes seguintes da mesma suíte.
      await user.setFeatures(lastPrivilegedUser.id, []);
    });
  });
});
