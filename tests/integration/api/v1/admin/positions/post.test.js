import { randomUUID } from "node:crypto";
import orchestrator from "tests/orchestrator.js";
import position from "@/models/position.js";

function uniquePositionName() {
  return `Cargo ${randomUUID()}`;
}

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

async function createSessionWithFeatures(features) {
  const testUser = await orchestrator.createUser();
  await orchestrator.activateUser(testUser);
  if (features.length > 0) {
    await orchestrator.addFeaturesToUser(testUser, features);
  }
  return await orchestrator.createSession(testUser);
}

function endpoint() {
  return `${orchestrator.API_URL}/admin/positions`;
}

describe("POST /api/v1/admin/positions", () => {
  describe("Usuário sem permissão", () => {
    test("Rejeitando usuário sem a feature correspondente", async () => {
      const sessionObject = await createSessionWithFeatures(["read:position"]);
      const response = await fetch(endpoint(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify({ name: uniquePositionName() }),
      });
      expect(response.status).toBe(403);
    });
  });

  describe("Usuário com permissão", () => {
    test("Cadastrando cargo com apenas a feature de criação", async () => {
      const sessionObject = await createSessionWithFeatures([
        "create:position",
      ]);
      const name = uniquePositionName();
      const response = await fetch(endpoint(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify({ name }),
      });

      expect(response.status).toBe(201);
      const body = await response.json();
      expect(body).toMatchObject({ name });
      expect(body.id).toBeDefined();
      expect(body).not.toHaveProperty("deleted_at");
    });

    test("Rejeitando nome duplicado sem diferenciar maiúsculas", async () => {
      const sessionObject = await createSessionWithFeatures([
        "create:position",
      ]);
      const duplicateName = uniquePositionName();
      await position.create({ name: duplicateName });

      const response = await fetch(endpoint(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify({ name: duplicateName.toLowerCase() }),
      });

      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({
        name: "ValidationError",
        message: "Já existe um cargo cadastrado com este nome.",
      });
    });

    test("Rejeitando nome acima de 60 caracteres", async () => {
      const sessionObject = await createSessionWithFeatures([
        "create:position",
      ]);
      const response = await fetch(endpoint(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify({ name: "C".repeat(61) }),
      });

      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({
        name: "ValidationError",
        message: "O campo name deve ser um texto entre 1 e 60 caracteres.",
      });
    });
  });
});
