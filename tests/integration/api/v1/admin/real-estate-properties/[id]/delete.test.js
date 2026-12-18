import orchestrator from "tests/orchestrator.js";
import database from "@/infra/database.js";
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

describe("DELETE /api/v1/admin/real-estate-properties/[id]", () => {
  describe("Usuário com permissão", () => {
    test("Excluindo logicamente um imóvel", async () => {
      const sessionObject = await createSessionWithFeatures([
        "delete:real_estate_property",
        "read:real_estate_property",
      ]);
      const record = await realEstateProperty.create(createPropertyInput());
      const response = await fetch(itemEndpoint(record.id), {
        method: "DELETE",
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });
      expect(response.status).toBe(200);
      await expect(realEstateProperty.findOneById(record.id)).rejects.toThrow(
        "O imóvel informado não foi encontrado.",
      );
      const result = await database.query({
        text: "SELECT deleted_at FROM real_estate_properties WHERE id = $1;",
        values: [record.id],
      });
      expect(result.rowCount).toBe(1);
      expect(result.rows[0].deleted_at).not.toBeNull();
    });
  });
});
