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

function itemEndpoint(id) {
  return `${collectionEndpoint()}/${id}`;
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

describe("PATCH /api/v1/certificates/[id]", () => {
  describe("Usuário com permissão", () => {
    test("Atualizando uma única certidão", async () => {
      const session = await createSessionWithFeatures([
        "update:certificate",
        "read:certificate",
      ]);
      const record = await createCertificate({}, session.userId);
      const response = await fetch(itemEndpoint(record.id), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({ applicant_name: "Requerente atualizado" }),
      });
      expect(response.status).toBe(200);
      expect(await response.json()).toMatchObject({
        id: record.id,
        applicant_name: "Requerente atualizado",
      });
    });

    test("Rejeitando a troca dos valores e do imóvel depois da emissão", async () => {
      const session = await createSessionWithFeatures([
        "update:certificate",
        "read:certificate",
      ]);
      const record = await createCertificate({}, session.userId);
      const response = await fetch(itemEndpoint(record.id), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({ total_value: 1, owner_name: "Outra pessoa" }),
      });
      expect(response.status).toBe(400);
      expect((await response.json()).message).toBe(
        "Os campos a seguir não podem ser alterados: total_value, owner_name.",
      );
    });

    test("Atualizando e limpando número e ano opcionais do protocolo", async () => {
      const session = await createSessionWithFeatures([
        "update:certificate",
        "read:certificate",
      ]);
      const record = await createCertificate({}, session.userId);

      const updateResponse = await fetch(itemEndpoint(record.id), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({
          protocol_number: 456,
          protocol_year: 2026,
        }),
      });

      expect(updateResponse.status).toBe(200);
      expect(await updateResponse.json()).toMatchObject({
        protocol_number: 456,
        protocol_year: 2026,
      });

      const clearResponse = await fetch(itemEndpoint(record.id), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({
          protocol_number: null,
          protocol_year: null,
        }),
      });

      expect(clearResponse.status).toBe(200);
      expect(await clearResponse.json()).toMatchObject({
        protocol_number: null,
        protocol_year: null,
      });
    });
  });
});
