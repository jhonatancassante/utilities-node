import orchestrator from "@/tests/orchestrator.ts";
import certificate from "@/models/certificate.ts";
import realEstateProperty from "@/models/real-estate-property.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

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

function itemEndpoint(id: string) {
  return `${collectionEndpoint()}/${id}`;
}

async function createCertificate(overrides = {}, userId?: string) {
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

describe("GET /api/v1/certificates/[id]", () => {
  describe("Usuário padrão", () => {
    test("Sem a feature correspondente", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);
      const record = await createCertificate();

      const response = await fetch(itemEndpoint(record.id), {
        headers: { Cookie: `session_id=${session.token}` },
      });
      expect(response.status).toBe(403);
      expect(await response.json()).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "read:certificate".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Consultando uma certidão", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:certificate",
      ]);
      const record = await createCertificate();
      const response = await fetch(itemEndpoint(record.id), {
        headers: { Cookie: `session_id=${session.token}` },
      });
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        // O registro como sai no JSON, sem o campo interno `deleted_at`.
        ...JSON.parse(JSON.stringify({ ...record, deleted_at: undefined })),
        applicant_name: "Requerente de teste",
      });
    });

    test.each(["00000000-0000-4000-8000-000000000000", "nao-e-uuid"])(
      "Com o identificador inexistente %s",
      async (id) => {
        const { session } = await orchestrator.createUserWithFeatures([
          "read:certificate",
        ]);

        const response = await fetch(itemEndpoint(id), {
          headers: { Cookie: `session_id=${session.token}` },
        });
        expect(response.status).toBe(404);
        expect(await response.json()).toEqual({
          name: "NotFoundError",
          message: "A certidão informada não foi encontrada.",
          action: "Verifique o ID e tente novamente.",
          status_code: 404,
        });
      },
    );
  });
});
