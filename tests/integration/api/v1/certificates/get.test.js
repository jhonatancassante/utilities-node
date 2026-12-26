import orchestrator from "tests/orchestrator.js";
import certificate from "@/models/certificate.js";
import realEstateProperty from "@/models/real-estate-property.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

async function createSessionWithFeatures(features) {
  const testUser = await orchestrator.createUser();
  await orchestrator.activateUser(testUser);
  if (features.length) {
    await orchestrator.addFeaturesToUser(testUser, features);
  }
  const session = await orchestrator.createSession(testUser);
  session.userId = testUser.id;
  return session;
}

async function createProperty(overrides = {}) {
  return realEstateProperty.create({
    year: 2026,
    physical_property_id: 987654,
    physical_registration: "001.002.003",
    ctm: "01.002.003.0001",
    ctm_count: 1,
    grouping: "I",
    land_area: 250,
    built_area: 100,
    construction_type: 10,
    points: 70,
    property_neighborhood: "Centro",
    owner_name: "Proprietário de teste",
    promissory_buyer: "Compromissário de teste",
    land_sector: "1",
    property_street: "Rua de Teste",
    ...overrides,
  });
}

function collectionEndpoint() {
  return `${orchestrator.API_URL}/certificates`;
}

async function createCertificate(overrides = {}, userId) {
  const property = await createProperty();
  return certificate.create(
    {
      protocol_number: 123,
      protocol_year: 2026,
      applicant_name: "Requerente de teste",
      purpose: "Valor venal",
      physical_property_id: property.physical_property_id,
      physical_registration: property.physical_registration,
      owner_name: property.owner_name,
      promissory_buyer: property.promissory_buyer,
      property_street: property.property_street,
      property_number: 123,
      property_neighborhood: property.property_neighborhood,
      property_block: null,
      property_lots: null,
      property_complement: null,
      owner_rg: null,
      land_area: 250,
      built_area: 100,
      land_value: 50000,
      building_value: 120000,
      total_value: 170000,
      observations: "Certidão emitida para teste.",
      ...overrides,
    },
    userId ?? (await orchestrator.createUser()).id,
  );
}

describe("GET /api/v1/certificates", () => {
  describe("Usuário sem permissão", () => {
    test("Rejeitando consulta sem a feature correspondente", async () => {
      const session = await createSessionWithFeatures([]);
      const response = await fetch(collectionEndpoint(), {
        headers: { Cookie: `session_id=${session.token}` },
      });
      expect(response.status).toBe(403);
    });
  });

  describe("Usuário com permissão", () => {
    test("Consultando certidões ativas com saída filtrada", async () => {
      const session = await createSessionWithFeatures(["read:certificate"]);
      const record = await createCertificate();
      const response = await fetch(collectionEndpoint(), {
        headers: { Cookie: `session_id=${session.token}` },
      });
      expect(response.status).toBe(200);
      const body = await response.json();
      expect(body).toMatchObject({ total: 1, page: 1, years: [2026] });
      expect(body.records[0].id).toBe(record.id);
      expect(body.records[0]).not.toHaveProperty("deleted_at");

      const search = async (term) =>
        (
          await fetch(
            `${collectionEndpoint()}?search=${encodeURIComponent(term)}`,
            { headers: { Cookie: `session_id=${session.token}` } },
          )
        ).json();
      expect((await search("proprietario")).total).toBe(1);
      expect((await search("%")).total).toBe(0);
    });
  });
});
