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

describe("GET /api/v1/admin/positions", () => {
  describe("Usuário sem permissão", () => {
    test("Rejeitando usuário sem a feature correspondente", async () => {
      const sessionObject = await createSessionWithFeatures([]);
      const response = await fetch(endpoint(), {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });
      expect(response.status).toBe(403);
    });
  });

  describe("Usuário com permissão", () => {
    test("Consultando cargos ativos com saída filtrada", async () => {
      const sessionObject = await createSessionWithFeatures(["read:position"]);
      const activeName = uniquePositionName();
      const created = await position.create({ name: activeName });
      const deleted = await position.create({ name: uniquePositionName() });
      await position.delete(deleted.id);

      const response = await fetch(endpoint(), {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      expect(response.status).toBe(200);
      const body = await response.json();
      expect(body).toEqual([
        expect.objectContaining({
          id: created.id,
          name: activeName,
        }),
      ]);
      expect(body[0]).not.toHaveProperty("deleted_at");
      expect(body[0]).not.toHaveProperty("password");
      expect(Date.parse(body[0].created_at)).not.toBeNaN();
      expect(Date.parse(body[0].updated_at)).not.toBeNaN();
    });
  });
});
