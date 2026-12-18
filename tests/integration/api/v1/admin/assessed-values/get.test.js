import orchestrator from "tests/orchestrator.js";
import assessedValue from "@/models/assessed-value.js";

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
  return `${orchestrator.API_URL}/admin/assessed-values`;
}

describe("GET /api/v1/admin/assessed-values", () => {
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
    test("Consultando registros ativos com saída filtrada", async () => {
      const sessionObject = await createSessionWithFeatures([
        "read:assessed_value",
      ]);
      const created = await assessedValue.create({
        year: 2026,
        decree: "12345",
        sector_1: 123.45,
      });
      const removed = await assessedValue.create({ year: 2025 });
      await assessedValue.delete(removed.id);
      const response = await fetch(endpoint(), {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });
      expect(response.status).toBe(200);
      const body = await response.json();
      expect(body.map((item) => item.id)).not.toContain(removed.id);
      expect(body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: created.id,
            year: 2026,
            decree: "12345",
            sector_1: "123.45",
          }),
        ]),
      );
      expect(body[0]).not.toHaveProperty("deleted_at");
      expect(Date.parse(body[0].created_at)).not.toBeNaN();
      expect(Date.parse(body[0].updated_at)).not.toBeNaN();
    });
  });
});
