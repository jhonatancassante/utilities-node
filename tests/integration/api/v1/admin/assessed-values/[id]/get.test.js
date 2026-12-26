import orchestrator from "tests/orchestrator.js";
import database from "@/infra/database.js";
import assessedValue from "@/models/assessed-value.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

// Só pode existir um registro de valores venais por exercício.
beforeEach(async () => {
  await database.query("DELETE FROM assessed_values;");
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

describe("GET /api/v1/admin/assessed-values/[id]", () => {
  describe("Usuário com permissão", () => {
    test("Com ID malformado", async () => {
      const method = "GET";
      const feature = "read:assessed_value";
      const sessionObject = await createSessionWithFeatures([feature]);
      const response = await fetch(endpoint("id-que-nao-e-uuid"), {
        method,
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      expect(response.status).toBe(404);
    });

    test("Consultando registro com saída filtrada", async () => {
      const sessionObject = await createSessionWithFeatures([
        "read:assessed_value",
      ]);
      const record = await createRecord();
      const response = await fetch(endpoint(record.id), {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });
      expect(response.status).toBe(200);
      const body = await response.json();
      expect(body).toMatchObject({
        id: record.id,
        year: 2028,
        decree: "98765",
        sector_1: "100.00",
      });
      expect(body).not.toHaveProperty("deleted_at");
    });

    test("Retornando 404 para registro inexistente", async () => {
      const sessionObject = await createSessionWithFeatures([
        "read:assessed_value",
      ]);
      const response = await fetch(
        endpoint("99999999-9999-4999-8999-999999999999"),
        {
          headers: { Cookie: `session_id=${sessionObject.token}` },
        },
      );
      expect(response.status).toBe(404);
    });
  });

  describe("Usuário sem permissão", () => {
    test("Rejeitando usuário sem a feature correspondente", async () => {
      const sessionObject = await createSessionWithFeatures([]);
      const record = await createRecord();
      const response = await fetch(endpoint(record.id), {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });
      expect(response.status).toBe(403);
    });
  });
});
