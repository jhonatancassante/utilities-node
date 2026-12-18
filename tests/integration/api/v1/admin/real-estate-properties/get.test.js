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

describe("GET /api/v1/admin/real-estate-properties", () => {
  describe("Usuário sem permissão", () => {
    test("Rejeitando usuário sem a feature correspondente", async () => {
      const sessionObject = await createSessionWithFeatures([]);
      const response = await fetch(collectionEndpoint(), {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });
      expect(response.status).toBe(403);
    });
  });

  describe("Usuário com permissão", () => {
    test("Consultando imóveis ativos com saída filtrada", async () => {
      const sessionObject = await createSessionWithFeatures([
        "read:real_estate_property",
      ]);
      const created = await realEstateProperty.create(createPropertyInput());
      const removed = await realEstateProperty.create(
        createPropertyInput({
          physical_property_id: 12346,
          physical_registration: "001.002.004",
          ctm: "01.002.004.0001",
        }),
      );
      await realEstateProperty.delete(removed.id);

      const response = await fetch(collectionEndpoint(), {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });
      expect(response.status).toBe(200);
      const body = await response.json();
      expect(body.map((item) => item.id)).toContain(created.id);
      expect(body.map((item) => item.id)).not.toContain(removed.id);
      expect(body[0]).not.toHaveProperty("deleted_at");
      expect(body[0]).toHaveProperty("physical_registration");
    });
  });
});
