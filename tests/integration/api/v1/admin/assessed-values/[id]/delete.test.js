import orchestrator from "tests/orchestrator.js";
import database from "@/infra/database.js";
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

function endpoint(id) {
  return `${orchestrator.API_URL}/admin/assessed-values/${id}`;
}

async function createRecord(overrides = {}) {
  return await assessedValue.create({
    year: 2028,
    decree: "98765",
    sector_1: 100,
    ...overrides,
  });
}

describe("DELETE /api/v1/admin/assessed-values/[id]", () => {
  describe("Usuário com permissão", () => {
    test("Com ID malformado", async () => {
      const method = "DELETE";
      const feature = "delete:assessed_value";
      const sessionObject = await createSessionWithFeatures([feature]);
      const response = await fetch(endpoint("id-que-nao-e-uuid"), {
        method,
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      expect(response.status).toBe(404);
    });

    test("Excluindo logicamente sem remover a linha do banco", async () => {
      const sessionObject = await createSessionWithFeatures([
        "delete:assessed_value",
        "read:assessed_value",
      ]);
      const record = await createRecord();
      const response = await fetch(endpoint(record.id), {
        method: "DELETE",
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });
      expect(response.status).toBe(200);
      expect(await response.json()).toMatchObject({
        id: record.id,
        year: 2028,
      });
      await expect(assessedValue.findOneById(record.id)).rejects.toThrow(
        "O registro de valores venais informado não foi encontrado.",
      );
      const result = await database.query({
        text: "SELECT deleted_at FROM assessed_values WHERE id = $1;",
        values: [record.id],
      });
      expect(result.rowCount).toBe(1);
      expect(result.rows[0].deleted_at).not.toBeNull();
    });
  });

  describe("Usuário sem permissão", () => {
    test("Rejeitando usuário sem a feature correspondente", async () => {
      const sessionObject = await createSessionWithFeatures([
        "read:assessed_value",
      ]);
      const record = await createRecord();
      const response = await fetch(endpoint(record.id), {
        method: "DELETE",
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });
      expect(response.status).toBe(403);
    });
  });
});
