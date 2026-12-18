import orchestrator from "tests/orchestrator.js";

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

function collectionEndpoint() {
  return `${orchestrator.API_URL}/admin/real-estate-properties`;
}

function bulkEndpoint() {
  return collectionEndpoint() + "/bulk";
}

function createPropertyInput(overrides = {}) {
  return {
    year: 2026,
    physical_property_id: 12345,
    physical_registration: "001.002.003",
    ctm: "01.002.003.0001",
    ctm_count: 1,
    grouping: "A",
    land_area: 250.5,
    built_area: 100,
    property_neighborhood: "Centro",
    owner_name: "Proprietário de teste",
    land_sector: "1",
    property_street: "Rua de Teste",
    ...overrides,
  };
}

describe("POST /api/v1/admin/real-estate-properties/bulk", () => {
  describe("Usuário com permissão", () => {
    test("Cadastrando imóveis em lote", async () => {
      const sessionObject = await createSessionWithFeatures([
        "create:real_estate_property",
        "read:real_estate_property",
      ]);
      const records = [
        createPropertyInput({
          physical_property_id: 20001,
          physical_registration: "002.001",
          ctm: "02.001",
        }),
        createPropertyInput({
          physical_property_id: 20002,
          physical_registration: "002.002",
          ctm: "02.002",
        }),
      ];
      const response = await fetch(bulkEndpoint(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify({ records }),
      });
      expect(response.status).toBe(201);
      const body = await response.json();
      expect(body).toHaveLength(2);
      expect(body.map((item) => item.physical_property_id)).toEqual([
        20001, 20002,
      ]);
      expect(body.every((item) => !("deleted_at" in item))).toBe(true);
    });

    test("Preenchendo a fração ideal com a área do terreno na importação em lote", async () => {
      const sessionObject = await createSessionWithFeatures([
        "create:real_estate_property",
        "read:real_estate_property",
      ]);
      const response = await fetch(bulkEndpoint(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify({
          records: [
            createPropertyInput({
              physical_property_id: 20003,
              physical_registration: "002.003",
              ctm: "02.003",
              land_area: 420,
              ideal_fraction: null,
            }),
          ],
        }),
      });
      expect(response.status).toBe(201);
      expect(await response.json()).toMatchObject([
        { land_area: "420.00", ideal_fraction: "420.00" },
      ]);
    });
  });
});
