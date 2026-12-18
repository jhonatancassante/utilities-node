import orchestrator from "tests/orchestrator.js";
import realEstateProperty from "@/models/real-estate-property.js";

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

function itemEndpoint(id) {
  return collectionEndpoint() + "/" + id;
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

describe("PATCH /api/v1/admin/real-estate-properties/[id]", () => {
  describe("Usuário com permissão", () => {
    test("Atualizando um imóvel", async () => {
      const sessionObject = await createSessionWithFeatures([
        "update:real_estate_property",
        "read:real_estate_property",
      ]);
      const record = await realEstateProperty.create(createPropertyInput());
      const response = await fetch(itemEndpoint(record.id), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify({
          owner_name: "Novo proprietário",
          built_area: 125.75,
        }),
      });
      expect(response.status).toBe(200);
      expect(await response.json()).toMatchObject({
        id: record.id,
        owner_name: "Novo proprietário",
        built_area: "125.75",
      });
    });
  });
});
