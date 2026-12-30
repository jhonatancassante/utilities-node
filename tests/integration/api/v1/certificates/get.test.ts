import orchestrator from "@/tests/orchestrator.ts";
import database from "@/infra/database.ts";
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

async function createCertificate(overrides = {}, userId?: string) {
  const property = await createProperty();
  return certificate.create(
    {
      protocol_number: 123,
      protocol_year: 2026,
      year: 2026,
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
  describe("Usuário padrão", () => {
    test("Sem a feature correspondente", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);
      const response = await fetch(collectionEndpoint(), {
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
    test("Listando as certidões sem os campos internos", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:certificate",
      ]);
      const record = await createCertificate();
      const response = await fetch(collectionEndpoint(), {
        headers: { Cookie: `session_id=${session.token}` },
      });
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        total: 1,
        page: 1,
        years: [2026],
        // O registro como sai no JSON, sem o campo interno `deleted_at`.
        records: [
          JSON.parse(JSON.stringify({ ...record, deleted_at: undefined })),
        ],
      });
    });

    test("Com uma certidão cujo emissor não tem mais conta", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:certificate",
      ]);
      const issuer = await orchestrator.createUser();
      const record = await createCertificate(
        { applicant_name: "Requerente sem emissor" },
        issuer.id,
      );
      await database.query({
        text: `
          DELETE FROM
            users
          WHERE
            id = $1
        ;`,
        values: [issuer.id],
      });

      const response = await fetch(
        `${collectionEndpoint()}?search=sem emissor`,
        { headers: { Cookie: `session_id=${session.token}` } },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody.records).toHaveLength(1);
      expect(responseBody.records[0]).toMatchObject({
        id: record.id,
        user_id: null,
        issuer_name: record.issuer_name,
      });
    });

    test("Com busca ignorando acentos e sem tratar `%` como curinga", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:certificate",
      ]);
      await createCertificate({ applicant_name: "Requerente José" });

      const search = async (term: string) =>
        (
          await fetch(
            `${collectionEndpoint()}?search=${encodeURIComponent(term)}`,
            { headers: { Cookie: `session_id=${session.token}` } },
          )
        ).json();
      expect((await search("requerente jose")).total).toBe(1);
      expect((await search("%")).total).toBe(0);
    });
  });
});
