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

describe("POST /api/v1/admin/features", () => {
  const featureInput = {
    name: "read:reports",
    label: "Consultar relatórios",
    group_name: "Relatórios",
    description: "Permite consultar relatórios.",
  };

  describe("Usuário anônimo", () => {
    test("Cadastrando uma feature", async () => {
      const response = await fetch(featuresUrl(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(featureInput),
      });

      expect(response.status).toBe(403);
    });
  });

  describe("Usuário padrão", () => {
    test("Cadastrando uma feature", async () => {
      const standardUser = await orchestrator.createUser();
      await orchestrator.activateUser(standardUser);
      const sessionObject = await orchestrator.createSession(standardUser);

      const response = await fetch(featuresUrl(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify(featureInput),
      });

      expect(response.status).toBe(403);
    });
  });

  describe("Usuário privilegiado", () => {
    test("Cadastrando uma feature com flags padrão", async () => {
      const { sessionObject } = await createPrivilegedSession();

      const response = await fetch(featuresUrl(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify(featureInput),
      });

      expect(response.status).toBe(201);
      const responseBody = await response.json();

      expect(responseBody).toMatchObject({
        ...featureInput,
        is_self_removable: true,
        is_privileged: false,
        is_protected: false,
      });
      expect(responseBody.id).toBeDefined();
      expect(responseBody).not.toHaveProperty("deleted_at");
      expect(Date.parse(responseBody.created_at)).not.toBeNaN();
      expect(Date.parse(responseBody.updated_at)).not.toBeNaN();
    });

    test("Rejeitando o cadastro de uma feature com nome duplicado", async () => {
      const { sessionObject } = await createPrivilegedSession();

      const firstResponse = await fetch(featuresUrl(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify({
          ...featureInput,
          name: "read:duplicatereports",
        }),
      });
      expect(firstResponse.status).toBe(201);

      const response = await fetch(featuresUrl(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify({
          ...featureInput,
          name: "read:duplicatereports",
        }),
      });

      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({
        name: "ValidationError",
        message: "Já existe uma feature cadastrada com este nome.",
      });
    });

    test("Rejeitando dados inválidos", async () => {
      const { sessionObject } = await createPrivilegedSession();

      const response = await fetch(featuresUrl(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify({ ...featureInput, name: "Read:invalidreports" }),
      });

      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({
        name: "ValidationError",
        message: "O nome da feature possui um formato inválido.",
      });
    });
  });
});
