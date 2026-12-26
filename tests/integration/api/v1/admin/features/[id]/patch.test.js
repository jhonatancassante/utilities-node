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

describe("PATCH /api/v1/admin/features/[id]", () => {
  describe("Usuário anônimo", () => {
    test("Alterando uma feature", async () => {
      const createdFeature = await createTestFeature();

      const response = await fetch(featureUrl(createdFeature.id), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label: "Ler relatórios" }),
      });

      expect(response.status).toBe(403);
    });
  });

  describe("Usuário padrão", () => {
    test("Alterando uma feature", async () => {
      const standardUser = await orchestrator.createUser();
      await orchestrator.activateUser(standardUser);
      const sessionObject = await orchestrator.createSession(standardUser);
      const createdFeature = await createTestFeature();

      const response = await fetch(featureUrl(createdFeature.id), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify({ label: "Ler relatórios" }),
      });

      expect(response.status).toBe(403);
    });
  });

  describe("Usuário privilegiado", () => {
    test("Alterando os dados de uma feature", async () => {
      const { sessionObject } = await createPrivilegedSession();
      const createdFeature = await createTestFeature();

      const response = await fetch(featureUrl(createdFeature.id), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify({
          label: "Ler relatórios",
          is_privileged: true,
        }),
      });

      expect(response.status).toBe(200);
      expect(await response.json()).toMatchObject({
        id: createdFeature.id,
        name: createdFeature.name,
        label: "Ler relatórios",
        is_privileged: true,
      });
    });

    test("Renomeando uma feature já atribuída a usuários", async () => {
      const { sessionObject } = await createPrivilegedSession();
      const createdFeature = await createTestFeature();
      const targetUser = await orchestrator.createUser();
      await orchestrator.addFeaturesToUser(targetUser, [createdFeature.name]);

      const response = await fetch(featureUrl(createdFeature.id), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify({ name: "read:documents" }),
      });

      expect(response.status).toBe(200);
      expect((await response.json()).name).toBe("read:documents");

      const updatedUser = await user.findOneById(targetUser.id);
      expect(updatedUser.features).toContain("read:documents");
      expect(updatedUser.features).not.toContain(createdFeature.name);
    });

    test("Rejeitando alteração de uma feature protegida", async () => {
      const { sessionObject } = await createPrivilegedSession();
      const protectedFeature = await feature.findOneByName("read:feature");

      const response = await fetch(featureUrl(protectedFeature.id), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify({ label: "Alteração indevida" }),
      });

      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({
        name: "ValidationError",
        message: "Esta feature está protegida e não pode ser alterada.",
      });
    });

    test("Rejeitando renomear uma feature da qual o login depende", async () => {
      const { sessionObject } = await createPrivilegedSession();
      const loginFeature = await feature.findOneByName("create:session");
      expect(loginFeature.is_protected).toBe(false);

      const response = await fetch(featureUrl(loginFeature.id), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify({ name: "create:sessao" }),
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
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${sessionObject.token}`,
          },
          body: JSON.stringify({ label: "Ler relatórios" }),
        },
      );

      expect(response.status).toBe(404);
    });
  });
});
