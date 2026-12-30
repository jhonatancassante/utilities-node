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

describe("PATCH /api/v1/certificates/[id]", () => {
  describe("Usuário padrão", () => {
    test("Sem a feature correspondente", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);
      const record = await createCertificate();

      const response = await fetch(itemEndpoint(record.id), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({ applicant_name: "Outro requerente" }),
      });
      expect(response.status).toBe(403);
      expect(await response.json()).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui uma das features: "update:certificate", "update:certificate:others".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Alterando a própria certidão", async () => {
      const { user, session } = await orchestrator.createUserWithFeatures([
        "update:certificate",
        "read:certificate",
      ]);
      const record = await createCertificate({}, user.id);
      const response = await fetch(itemEndpoint(record.id), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({ applicant_name: "Requerente atualizado" }),
      });
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        // O registro como sai no JSON, sem o campo interno `deleted_at`.
        ...JSON.parse(JSON.stringify({ ...record, deleted_at: undefined })),
        applicant_name: "Requerente atualizado",
        updated_at: responseBody.updated_at,
      });
      expect(responseBody.updated_at > record.updated_at.toISOString()).toBe(
        true,
      );

      const stored = await certificate.findOneById(record.id);
      expect(stored.applicant_name).toBe("Requerente atualizado");
    });

    test("Com uma certidão cujo emissor não tem mais conta", async () => {
      const issuer = await orchestrator.createUser();
      const record = await createCertificate({}, issuer.id);
      await database.query({
        text: `
          DELETE FROM
            users
          WHERE
            id = $1
        ;`,
        values: [issuer.id],
      });

      for (const [feature, expectedStatus] of [
        ["update:certificate", 403],
        ["update:certificate:others", 200],
      ] as const) {
        const { session } = await orchestrator.createUserWithFeatures([
          feature,
        ]);
        const response = await fetch(itemEndpoint(record.id), {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ applicant_name: "Requerente corrigido" }),
        });
        expect(response.status).toBe(expectedStatus);
      }

      const stored = await certificate.findOneById(record.id);
      expect(stored).toMatchObject({
        user_id: null,
        applicant_name: "Requerente corrigido",
      });
    });

    test("Com campos que não mudam depois da emissão", async () => {
      const { user, session } = await orchestrator.createUserWithFeatures([
        "update:certificate",
        "read:certificate",
      ]);
      const record = await createCertificate({}, user.id);
      const response = await fetch(itemEndpoint(record.id), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({ total_value: 1, owner_name: "Outra pessoa" }),
      });
      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({
        name: "ValidationError",
        message:
          "Os campos a seguir não podem ser alterados: total_value, owner_name.",
        action:
          "Envie apenas os campos: applicant_name, purpose, protocol_number, protocol_year, observations, validity_days.",
        status_code: 400,
      });
    });

    test("Preenchendo e limpando o número e o ano do protocolo", async () => {
      const { user, session } = await orchestrator.createUserWithFeatures([
        "update:certificate",
        "read:certificate",
      ]);
      const record = await createCertificate({}, user.id);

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

    test("Com o número do protocolo sem o ano", async () => {
      const { user, session } = await orchestrator.createUserWithFeatures([
        "update:certificate",
        "read:certificate",
      ]);
      const record = await createCertificate(
        { protocol_number: null, protocol_year: null },
        user.id,
      );

      const response = await fetch(itemEndpoint(record.id), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({ protocol_number: 456 }),
      });

      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "O número e o ano do protocolo devem ser informados juntos.",
        action: "Informe os dois ou deixe os dois em branco.",
        status_code: 400,
      });
    });

    test("Com uma certidão antiga só com o número, altera os outros campos", async () => {
      const { user, session } = await orchestrator.createUserWithFeatures([
        "update:certificate",
        "read:certificate",
      ]);
      const record = await createCertificate({}, user.id);
      await database.query({
        text: `
          UPDATE
            certificates
          SET
            protocol_year = NULL
          WHERE
            id = $1
        ;`,
        values: [record.id],
      });

      const response = await fetch(itemEndpoint(record.id), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({ purpose: "Inventário" }),
      });

      expect(response.status).toBe(200);
      expect((await response.json()).purpose).toBe("Inventário");
    });

    test("Com a certidão de outro usuário sem `update:certificate:others`", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:certificate",
      ]);
      const record = await createCertificate();

      const response = await fetch(itemEndpoint(record.id), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({ applicant_name: "Outro requerente" }),
      });
      expect(response.status).toBe(403);
      expect(await response.json()).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para alterar esta certidão.",
        action:
          "Para alterar esta certidão, solicite a permissão adequada ao administrador.",
        status_code: 403,
      });

      const stored = await certificate.findOneById(record.id);
      expect(stored.applicant_name).toBe("Requerente de teste");
    });

    test("Com a certidão de outro usuário e `update:certificate:others`", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:certificate:others",
        "read:certificate",
      ]);
      const record = await createCertificate();

      const response = await fetch(itemEndpoint(record.id), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({ applicant_name: "Requerente corrigido" }),
      });
      expect(response.status).toBe(200);
      expect((await response.json()).applicant_name).toBe(
        "Requerente corrigido",
      );
    });
  });
});
