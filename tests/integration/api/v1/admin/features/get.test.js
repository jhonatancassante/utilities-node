import orchestrator from "tests/orchestrator.js";
import feature from "@/models/feature.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

async function createPrivilegedSession(features) {
  const protectedFeatures =
    features ??
    (await feature.findAll())
      .filter((item) => item.is_protected)
      .map((item) => item.name);
  const privilegedUser = await orchestrator.createUser();
  await orchestrator.activateUser(privilegedUser);
  await orchestrator.addFeaturesToUser(privilegedUser, [
    ...protectedFeatures,
    "read:session",
  ]);
  const sessionObject = await orchestrator.createSession(privilegedUser);
  return { privilegedUser, sessionObject };
}

function featuresUrl() {
  return `${orchestrator.API_URL}/admin/features`;
}

describe("GET /api/v1/admin/features", () => {
  describe("Usuário anônimo", () => {
    test("Consultando as features", async () => {
      const response = await fetch(featuresUrl());

      expect(response.status).toBe(403);
      expect(await response.json()).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action: 'Verifique se o seu usuário possui a feature "read:feature".',
        status_code: 403,
      });
    });
  });

  describe("Usuário padrão", () => {
    test("Consultando as features", async () => {
      const standardUser = await orchestrator.createUser();
      await orchestrator.activateUser(standardUser);
      const sessionObject = await orchestrator.createSession(standardUser);

      const response = await fetch(featuresUrl(), {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      expect(response.status).toBe(403);
    });
  });

  describe("Usuário privilegiado", () => {
    test("Consultando as features ativas sem expor dados internos", async () => {
      const { sessionObject } = await createPrivilegedSession();

      const response = await fetch(featuresUrl(), {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      expect(response.status).toBe(200);
      const responseBody = await response.json();

      expect(responseBody.length).toBeGreaterThan(0);
      expect(responseBody).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            name: "create:feature",
            label: "Criar feature",
            group_name: "Features",
            is_self_removable: true,
            is_privileged: true,
            is_protected: true,
          }),
        ]),
      );
      expect(responseBody[0]).not.toHaveProperty("deleted_at");
      expect(responseBody[0]).not.toHaveProperty("password");
      expect(Date.parse(responseBody[0].created_at)).not.toBeNaN();
      expect(Date.parse(responseBody[0].updated_at)).not.toBeNaN();
    });

    test("Consultando features cadastradas dinamicamente", async () => {
      const { sessionObject } = await createPrivilegedSession();
      const dynamicFeature = await feature.create({
        name: "read:dynamicreports",
        label: "Consultar relatórios dinâmicos",
        group_name: "Relatórios",
        description: "Permite consultar relatórios criados dinamicamente.",
        is_privileged: true,
      });

      const response = await fetch(featuresUrl(), {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      expect(response.status).toBe(200);
      expect(await response.json()).toContainEqual(
        expect.objectContaining({
          name: dynamicFeature.name,
          label: dynamicFeature.label,
          group_name: dynamicFeature.group_name,
          is_privileged: true,
        }),
      );
    });
  });
});
