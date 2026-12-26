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

describe("DELETE /api/v1/admin/real-estate-properties/bulk", () => {
  describe("Usuário com permissão", () => {
    test("Excluindo vários imóveis em uma única operação", async () => {
      const sessionObject = await createSessionWithFeatures([
        "delete:real_estate_property",
        "read:real_estate_property",
      ]);
      const inputs = [
        createPropertyInput({
          physical_property_id: 30001,
          physical_registration: "003.001",
          ctm: "03.001",
        }),
        createPropertyInput({
          physical_property_id: 30002,
          physical_registration: "003.002",
          ctm: "03.002",
        }),
      ];
      const records = [];
      for (const input of inputs) {
        records.push(await realEstateProperty.create(input));
      }
      const response = await fetch(bulkEndpoint(), {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify({ ids: records.map((record) => record.id) }),
      });
      expect(response.status).toBe(200);
      expect(await response.json()).toHaveLength(2);
      for (const record of records) {
        await expect(realEstateProperty.findOneById(record.id)).rejects.toThrow(
          "O imóvel informado não foi encontrado.",
        );
      }
    });
  });
});
