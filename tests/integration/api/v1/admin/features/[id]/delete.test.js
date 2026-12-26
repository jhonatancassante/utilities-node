import orchestrator from "tests/orchestrator.js";
import feature from "@/models/feature.js";
import user from "@/models/user.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

async function createPrivilegedSession() {
  const protectedFeatures = (await feature.findAll())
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

function featureUrl(id) {
  return `${orchestrator.API_URL}/admin/features/${id}`;
}

let nextFeatureNumber = 1;

async function createTestFeature(overrides = {}) {
  const featureNumber = nextFeatureNumber++;
  return await feature.create({
    name: `read:reports${featureNumber}`,
    label: "Consultar relatórios",
    group_name: "Relatórios",
    description: "Permite consultar relatórios.",
    ...overrides,
  });
}

describe("DELETE /api/v1/admin/features/[id]", () => {
  describe("Usuário anônimo", () => {
    test("Excluindo uma feature", async () => {
      const createdFeature = await createTestFeature();

      const response = await fetch(featureUrl(createdFeature.id), {
        method: "DELETE",
      });

      expect(response.status).toBe(403);
    });
  });

  describe("Usuário padrão", () => {
    test("Excluindo uma feature", async () => {
      const standardUser = await orchestrator.createUser();
      await orchestrator.activateUser(standardUser);
      const sessionObject = await orchestrator.createSession(standardUser);
      const createdFeature = await createTestFeature();

      const response = await fetch(featureUrl(createdFeature.id), {
        method: "DELETE",
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      expect(response.status).toBe(403);
    });
  });

  describe("Usuário privilegiado", () => {
    test("Excluindo logicamente uma feature e removendo-a dos usuários", async () => {
      const { sessionObject } = await createPrivilegedSession();
      const createdFeature = await createTestFeature();
      const targetUser = await orchestrator.createUser();
      await orchestrator.addFeaturesToUser(targetUser, [createdFeature.name]);

      const response = await fetch(featureUrl(createdFeature.id), {
        method: "DELETE",
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      expect(response.status).toBe(200);
      expect(await response.json()).toMatchObject({
        id: createdFeature.id,
        name: createdFeature.name,
      });

      await expect(feature.findOneById(createdFeature.id)).rejects.toThrow(
        "A feature com o ID informado não foi encontrada.",
      );
      const updatedUser = await user.findOneById(targetUser.id);
      expect(updatedUser.features).not.toContain(createdFeature.name);
    });

    test("Rejeitando exclusão de uma feature protegida", async () => {
      const { sessionObject } = await createPrivilegedSession();
      const protectedFeature = await feature.findOneByName("read:feature");

      const response = await fetch(featureUrl(protectedFeature.id), {
        method: "DELETE",
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({
        name: "ValidationError",
        message: "Esta feature está protegida e não pode ser excluída.",
      });
    });

    test("Exclui feature não removível do catálogo e remove sua atribuição dos usuários", async () => {
      const { sessionObject } = await createPrivilegedSession();
      const createdFeature = await createTestFeature({
        name: "read:lockedreports",
        is_self_removable: false,
      });
      const targetUser = await orchestrator.createUser();
      await orchestrator.addFeaturesToUser(targetUser, [createdFeature.name]);

      const response = await fetch(featureUrl(createdFeature.id), {
        method: "DELETE",
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      expect(response.status).toBe(200);
      expect(await response.json()).toMatchObject({
        id: createdFeature.id,
        name: createdFeature.name,
      });
      await expect(feature.findOneById(createdFeature.id)).rejects.toThrow(
        "A feature com o ID informado não foi encontrada.",
      );
      const updatedUser = await user.findOneById(targetUser.id);
      expect(updatedUser.features).not.toContain(createdFeature.name);
    });

    test("Rejeitando a exclusão de uma feature da qual o login depende", async () => {
      const { sessionObject } = await createPrivilegedSession();
      const loginFeature = await feature.findOneByName("create:session");
      expect(loginFeature.is_protected).toBe(false);

      const response = await fetch(featureUrl(loginFeature.id), {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
      });

      expect(response.status).toBe(400);
      expect((await feature.findOneById(loginFeature.id)).name).toBe(
        "create:session",
      );
    });

    test("Com ID inexistente", async () => {
      const { sessionObject } = await createPrivilegedSession();

      const response = await fetch(
        featureUrl("99999999-9999-4999-8999-999999999999"),
        {
          method: "DELETE",
          headers: { Cookie: `session_id=${sessionObject.token}` },
        },
      );

      expect(response.status).toBe(404);
    });
  });
});
