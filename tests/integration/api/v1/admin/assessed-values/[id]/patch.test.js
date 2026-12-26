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

describe("PATCH /api/v1/admin/assessed-values/[id]", () => {
  describe("Usuário sem permissão", () => {
    test("Rejeitando usuário sem a feature correspondente", async () => {
      const sessionObject = await createSessionWithFeatures([
        "read:assessed_value",
      ]);
      const record = await createRecord();
      const response = await fetch(endpoint(record.id), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify({ sector_1: 200 }),
      });
      expect(response.status).toBe(403);
    });
  });

  describe("Usuário com permissão", () => {
    test("Atualizando registro", async () => {
      const sessionObject = await createSessionWithFeatures([
        "update:assessed_value",
        "read:assessed_value",
      ]);
      const record = await createRecord();
      const response = await fetch(endpoint(record.id), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify({ year: 2029, decree: null, sector_1: 250.25 }),
      });
      expect(response.status).toBe(200);
      expect(await response.json()).toMatchObject({
        id: record.id,
        year: 2029,
        decree: null,
        sector_1: "250.25",
      });
    });

    test("Rejeitando atualização sem campos", async () => {
      const sessionObject = await createSessionWithFeatures([
        "update:assessed_value",
        "read:assessed_value",
      ]);
      const record = await createRecord();
      const response = await fetch(endpoint(record.id), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify({}),
      });
      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({
        name: "ValidationError",
        message: "Nenhum dado foi informado para atualização.",
      });
    });
  });
});
