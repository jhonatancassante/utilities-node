import { version as uuidVersion } from "uuid";

import orchestrator from "@/tests/orchestrator.ts";
import database from "@/infra/database.ts";
import certificate from "@/models/certificate.ts";
import realEstateProperty from "@/models/real-estate-property.ts";
import assessedValue from "@/models/assessed-value.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

// Só pode existir um registro de valores venais por exercício.
beforeEach(async () => {
  await database.query(`
    DELETE FROM
      assessed_values
  ;`);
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

describe("POST /api/v1/certificates", () => {
  describe("Usuário padrão", () => {
    test("Sem a feature correspondente", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);
      const property = await createProperty();
      const response = await fetch(collectionEndpoint(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({
          applicant_name: "Requerente",
          purpose: "Valor venal",
          physical_property_id: property.physical_property_id,
        }),
      });
      expect(response.status).toBe(403);
      expect(await response.json()).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "create:certificate".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Emitindo uma certidão sem expor os campos internos", async () => {
      const { user, session } = await orchestrator.createUserWithFeatures([
        "create:certificate",
        "read:certificate",
      ]);
      await database.query({
        text: `
          UPDATE
            users
          SET
            name = $2,
            position = $3
          WHERE
            id = $1
        ;`,
        values: [user.id, "Jhonatan de Teste", "Escriturário"],
      });
      const property = await createProperty();
      await assessedValue.create({
        year: 2026,
        sector_1: 200,
        residential_medium: 1200,
      });
      const response = await fetch(collectionEndpoint(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({
          protocol_number: 456,
          protocol_year: 2026,
          applicant_name: "Novo requerente",
          purpose: "Valor venal",
          physical_property_id: property.physical_property_id,
          year: 2026,
          owner_rg: null,
          observations: "Certidão emitida para teste.",
        }),
      });
      expect(response.status).toBe(201);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        id: responseBody.id,
        user_id: user.id,
        issuer_name: "Jhonatan de Teste",
        issuer_position: "Escriturário",
        protocol_number: 456,
        protocol_year: 2026,
        applicant_name: "Novo requerente",
        year: 2026,
        purpose: "Valor venal",
        physical_property_id: 987654,
        physical_registration: "001.002.003",
        owner_name: "Proprietário de teste",
        owner_rg: null,
        promissory_buyer: "Compromissário de teste",
        property_street: "Rua de Teste",
        property_number: null,
        property_neighborhood: "Centro",
        property_block: null,
        property_lots: null,
        property_complement: null,
        land_area: "250.00",
        built_area: "100.00",
        land_value: "50000.00",
        building_value: "120000.00",
        total_value: "170000.00",
        observations: "Certidão emitida para teste.",
        validity_days: 30,
        is_updated: true,
        created_at: responseBody.created_at,
        updated_at: responseBody.updated_at,
      });
      expect(uuidVersion(responseBody.id)).toBe(4);
      expect(Date.parse(responseBody.created_at)).not.toBeNaN();
      expect(Date.parse(responseBody.updated_at)).not.toBeNaN();

      const stored = await certificate.findOneById(responseBody.id);
      expect(stored.user_id).toBe(user.id);
      expect(stored.total_value).toBe("170000.00");
    });

    test("Com o dono e os valores no corpo, que são ignorados", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:certificate",
      ]);
      const property = await createProperty({ physical_property_id: 987653 });
      await assessedValue.create({
        year: 2026,
        sector_1: 200,
        residential_medium: 1200,
      });

      const response = await fetch(collectionEndpoint(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({
          applicant_name: "Requerente",
          purpose: "Valor venal",
          physical_property_id: property.physical_property_id,
          year: 2026,
          owner_name: "Outro dono",
          land_value: 1,
          building_value: 1,
          total_value: 1,
        }),
      });
      expect(response.status).toBe(201);

      const responseBody = await response.json();

      expect(responseBody).toMatchObject({
        owner_name: "Proprietário de teste",
        land_value: "50000.00",
        building_value: "120000.00",
        total_value: "170000.00",
      });
    });

    test.each([
      [true, "50000.00", "12000.00", "62000.00"],
      [false, "60000.00", "24000.00", "84000.00"],
    ])(
      "Com `is_updated` %s, usando a versão correspondente do imóvel",
      async (
        isUpdated,
        expectedLandValue,
        expectedBuildingValue,
        expectedTotalValue,
      ) => {
        const { session } = await orchestrator.createUserWithFeatures([
          "create:certificate",
          "read:certificate",
        ]);
        const physicalPropertyId = isUpdated ? 987659 : 987658;
        await createProperty({
          physical_property_id: physicalPropertyId,
          land_area: 250,
          ideal_fraction: 250,
          built_area: 10,
        });
        await createProperty({
          physical_property_id: physicalPropertyId,
          annual: true,
          land_area: 300,
          ideal_fraction: 300,
          built_area: 20,
        });
        await assessedValue.create({
          year: 2026,
          sector_1: 200,
          residential_medium: 1200,
        });

        const response = await fetch(collectionEndpoint(), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({
            applicant_name: "Requerente de teste",
            purpose: "Valor venal",
            physical_property_id: physicalPropertyId,
            year: 2026,
            is_updated: isUpdated,
          }),
        });

        expect(response.status).toBe(201);
        expect(await response.json()).toMatchObject({
          land_value: expectedLandValue,
          building_value: expectedBuildingValue,
          total_value: expectedTotalValue,
        });
      },
    );

    test.each([
      [null, 250, "50000.00", "120000.00", "170000.00"],
      ["12.345.678-9", 0, "25000.00", "60000.00", "85000.00"],
      ["12.345.678-9", 500, "25000.00", "60000.00", "85000.00"],
      ["12.345.678-9", 500.01, "35000.00", "84000.00", "119000.00"],
      ["12.345.678-9", 1000, "35000.00", "84000.00", "119000.00"],
      ["12.345.678-9", 1000.01, "50000.00", "120000.00", "170000.00"],
    ])(
      "Com o RG %s e terreno de %s m²",
      async (
        ownerRg,
        landArea,
        expectedLandValue,
        expectedBuildingValue,
        expectedTotalValue,
      ) => {
        const { session } = await orchestrator.createUserWithFeatures([
          "create:certificate",
          "read:certificate",
        ]);
        const physicalPropertyId = 987680 + Math.round(landArea * 100);
        const property = await createProperty({
          physical_property_id: physicalPropertyId,
          land_area: landArea,
          ideal_fraction: 250,
        });
        await assessedValue.create({
          year: 2026,
          sector_1: 200,
          residential_medium: 1200,
        });

        const response = await fetch(collectionEndpoint(), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({
            applicant_name: "Requerente de teste",
            purpose: "Valor venal",
            physical_property_id: property.physical_property_id,
            year: 2026,
            owner_rg: ownerRg,
          }),
        });

        expect(response.status).toBe(201);
        expect(await response.json()).toMatchObject({
          land_value: expectedLandValue,
          building_value: expectedBuildingValue,
          total_value: expectedTotalValue,
        });
      },
    );

    test("Com imóveis englobados, a partir do cadastro terminado em 01", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:certificate",
        "read:certificate",
      ]);
      const registrations = ["01", "02", "03", "04", "05"];
      let requestedProperty;

      for (const [index, suffix] of registrations.entries()) {
        const property = await createProperty({
          physical_property_id: 987660 + index,
          physical_registration: `25.00003.0163.${suffix}`,
          ctm: suffix === "02" ? "25000030163" : "25.00003.0163",
          ctm_count: 5,
          grouping: suffix === "01" ? "P" : "A",
          land_area: suffix === "01" ? 1000 : 999,
          built_area: 10,
          ideal_fraction: 0.1,
          owner_name:
            suffix === "01"
              ? "Proprietário principal"
              : `Proprietário ${suffix}`,
          promissory_buyer: null,
          property_street:
            suffix === "01" ? "Rua do cadastro principal" : `Rua ${suffix}`,
        });
        if (suffix === "03") {
          requestedProperty = property;
        }
      }

      await assessedValue.create({
        year: 2026,
        sector_1: 200,
        residential_medium: 1200,
      });

      // Cadastro antigo, de antes de a inscrição ganhar os pontos na gravação.
      await database.query(`
        UPDATE
          real_estate_properties
        SET
          physical_registration = REPLACE(physical_registration, '.', '')
        WHERE
          physical_property_id IN (987660, 987661)
      ;`);

      const response = await fetch(collectionEndpoint(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({
          applicant_name: "Requerente de teste",
          purpose: "Valor venal",
          physical_property_id: requestedProperty!.physical_property_id,
          year: 2026,
          observations: "Certidão de imóvel englobado.",
        }),
      });

      expect(response.status).toBe(201);
      expect(await response.json()).toMatchObject({
        physical_registration: "25.00003.0163.01/02/03/04/05",
        owner_name: "Proprietário principal",
        promissory_buyer: "Proprietário principal",
        property_street: "Rua do cadastro principal",
        land_area: "1000.00",
        built_area: "50.00",
        land_value: "100.00",
        building_value: "60000.00",
        total_value: "60100.00",
      });
    });

    test("Com imóveis englobados e o desconto por RG", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:certificate",
        "read:certificate",
      ]);
      const physicalPropertyId = 987690;
      const ctm = "25.00003.0166";

      await createProperty({
        physical_property_id: physicalPropertyId,
        physical_registration: `${ctm}.01`,
        ctm,
        ctm_count: 2,
        grouping: "P",
        land_area: 500,
        built_area: 10,
        ideal_fraction: 0.1,
      });
      await createProperty({
        physical_property_id: physicalPropertyId + 1,
        physical_registration: `${ctm}.02`,
        ctm,
        ctm_count: 2,
        grouping: "A",
        land_area: 999,
        built_area: 10,
        ideal_fraction: 0.1,
      });
      await assessedValue.create({
        year: 2026,
        sector_1: 200,
        residential_medium: 1200,
      });

      const response = await fetch(collectionEndpoint(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({
          applicant_name: "Requerente de teste",
          purpose: "Valor venal",
          physical_property_id: physicalPropertyId,
          year: 2026,
          owner_rg: "12.345.678-9",
        }),
      });

      expect(response.status).toBe(201);
      expect(await response.json()).toMatchObject({
        land_area: "500.00",
        land_value: "20.00",
        building_value: "12000.00",
        total_value: "12020.00",
      });
    });

    test("Com todos os cadastros do CTM individuais (I)", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:certificate",
        "read:certificate",
      ]);
      const physicalPropertyId = 987665;
      await createProperty({
        physical_property_id: physicalPropertyId,
        physical_registration: "25.00003.0165.01",
        ctm: "25.00003.0165",
        ctm_count: 2,
        grouping: "I",
        land_area: 100,
        ideal_fraction: 100,
        built_area: 10,
      });
      await createProperty({
        physical_property_id: physicalPropertyId + 1,
        physical_registration: "25.00003.0165.02",
        ctm: "25.00003.0165",
        ctm_count: 2,
        grouping: "I",
        land_area: 200,
        ideal_fraction: 200,
        built_area: 20,
      });
      await assessedValue.create({
        year: 2026,
        sector_1: 200,
        residential_medium: 1200,
      });

      const response = await fetch(collectionEndpoint(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({
          applicant_name: "Requerente de teste",
          purpose: "Valor venal",
          physical_property_id: physicalPropertyId + 1,
          year: 2026,
        }),
      });

      expect(response.status).toBe(201);
      expect(await response.json()).toMatchObject({
        physical_registration: "25.00003.0165.02",
        land_area: "200.00",
        built_area: "20.00",
        land_value: "40000.00",
        building_value: "24000.00",
        total_value: "64000.00",
      });
    });

    test("Com contagem de CTM igual a zero", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:certificate",
        "read:certificate",
      ]);
      const property = await createProperty({
        physical_property_id: 987670,
        ctm: "25.00003.0170",
        ctm_count: 0,
        grouping: "I",
      });
      await assessedValue.create({
        year: 2026,
        sector_1: 200,
        residential_medium: 1200,
      });

      const response = await fetch(collectionEndpoint(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({
          applicant_name: "Requerente de teste",
          purpose: "Valor venal",
          physical_property_id: property.physical_property_id,
          year: 2026,
        }),
      });

      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({
        name: "ValidationError",
        message:
          "O CTM 25.00003.0170 informa uma contagem inválida de 0 cadastros vinculados.",
        action:
          "Corrija a contagem de cadastros vinculados ao CTM antes de emitir a certidão.",
        status_code: 400,
      });
    });

    test("Com o valor calculado acima do limite da coluna", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:certificate",
        "read:certificate",
      ]);
      const property = await createProperty({
        physical_property_id: 987671,
        ctm: "25.00003.0171",
        land_area: 100_000_000,
      });
      await assessedValue.create({
        year: 2026,
        sector_1: 200,
        residential_medium: 1200,
      });

      const response = await fetch(collectionEndpoint(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({
          applicant_name: "Requerente de teste",
          purpose: "Valor venal",
          physical_property_id: property.physical_property_id,
          year: 2026,
        }),
      });

      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({
        name: "ValidationError",
        message:
          "O campo land_value deve ser um número com até duas casas decimais entre 0 e 9999999999.99.",
        action: "Revise o número informado.",
        status_code: 400,
      });
    });

    test.each([
      [
        "25.00004.0001",
        "A",
        "A",
        "25.00004.0001.01 (englobamento A), nenhum cadastro marcado como P",
      ],
      [
        "25.00004.0003",
        "A",
        "P",
        "25.00004.0003.01 (englobamento A), 25.00004.0003.02 (englobamento P)",
      ],
      [
        "25.00004.0005",
        "P",
        "P",
        "25.00004.0005.02 (englobamento P), mais de um cadastro marcado como P",
      ],
      [
        "25.00004.0007",
        "I",
        "A",
        "25.00004.0007.01 (englobamento I), nenhum cadastro marcado como P",
      ],
      ["25.00004.0009", "P", "I", "25.00004.0009.02 (englobamento I)"],
    ])(
      "Com o CTM %s, de englobamento %s no cadastro .01 e %s no .02",
      async (ctm, mainGrouping, secondGrouping, problems) => {
        const { session } = await orchestrator.createUserWithFeatures([
          "create:certificate",
          "read:certificate",
        ]);
        const physicalPropertyId = 990000 + Number(ctm.slice(-4));
        await createProperty({
          physical_property_id: physicalPropertyId,
          physical_registration: `${ctm}.01`,
          ctm,
          ctm_count: 2,
          grouping: mainGrouping,
        });
        await createProperty({
          physical_property_id: physicalPropertyId + 1,
          physical_registration: `${ctm}.02`,
          ctm,
          ctm_count: 2,
          grouping: secondGrouping,
        });
        await assessedValue.create({
          year: 2026,
          sector_1: 200,
          residential_medium: 1200,
        });

        const response = await fetch(collectionEndpoint(), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({
            applicant_name: "Requerente de teste",
            purpose: "Valor venal",
            physical_property_id: physicalPropertyId,
            year: 2026,
          }),
        });

        expect(response.status).toBe(400);
        expect(await response.json()).toEqual({
          name: "ValidationError",
          message: `O CTM ${ctm} possui inconsistências no englobamento: ${problems}.`,
          action:
            "Todos os cadastros devem ser I ou, no caso de englobamento, o cadastro terminado em .01 deve ser P e todos os demais devem ser A.",
          status_code: 400,
        });
      },
    );

    test("Com menos cadastros ativos do que a contagem do CTM", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:certificate",
      ]);
      const property = await createProperty({
        physical_property_id: 987667,
        ctm: "25.00003.0164",
        ctm_count: 2,
        grouping: "P",
      });
      await assessedValue.create({
        year: 2026,
        sector_1: 200,
        residential_medium: 1200,
      });

      const response = await fetch(collectionEndpoint(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({
          applicant_name: "Requerente de teste",
          purpose: "Valor venal",
          physical_property_id: property.physical_property_id,
          year: 2026,
        }),
      });

      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({
        name: "ValidationError",
        message:
          "O CTM 25.00003.0164 informa 2 cadastros vinculados, mas foram encontrados 1 cadastros ativos no exercício utilizado.",
        action:
          "Revise os cadastros vinculados ao CTM antes de emitir a certidão.",
        status_code: 400,
      });
    });

    test("Com contagens divergentes entre cadastros do mesmo CTM", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:certificate",
        "read:certificate",
      ]);
      const physicalPropertyId = 987676;
      const ctm = "25.00003.0175";
      await createProperty({
        physical_property_id: physicalPropertyId,
        physical_registration: `${ctm}.01`,
        ctm,
        ctm_count: 2,
        grouping: "P",
      });
      await createProperty({
        physical_property_id: physicalPropertyId + 1,
        physical_registration: `${ctm}.02`,
        ctm,
        ctm_count: 3,
        grouping: "A",
      });
      await assessedValue.create({
        year: 2026,
        sector_1: 200,
        residential_medium: 1200,
      });

      const response = await fetch(collectionEndpoint(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({
          applicant_name: "Requerente de teste",
          purpose: "Valor venal",
          physical_property_id: physicalPropertyId,
          year: 2026,
        }),
      });

      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: `O CTM ${ctm} possui contagens divergentes entre os cadastros: ${ctm}.02 (contagem 3).`,
        action:
          "Corrija a contagem de cadastros vinculados em todos os imóveis do CTM antes de emitir a certidão.",
        status_code: 400,
      });
    });

    test("Com exercício anterior ao do cadastro do imóvel", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:certificate",
        "read:certificate",
      ]);
      // Sem cadastro em 2024, vale o do ano corrente no fuso de Brasília.
      const currentYear = Number(
        new Intl.DateTimeFormat("en-US", {
          timeZone: "America/Sao_Paulo",
          year: "numeric",
        }).format(new Date()),
      );
      const property = await createProperty({
        year: currentYear,
        physical_property_id: 987695,
      });
      await assessedValue.create({
        year: 2024,
        sector_1: 100,
        residential_medium: 500,
      });
      const response = await fetch(collectionEndpoint(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({
          applicant_name: "Requerente de teste",
          purpose: "Valor venal",
          physical_property_id: property.physical_property_id,
          year: 2024,
          observations: "Certidão emitida para teste.",
        }),
      });
      expect(response.status).toBe(201);
      expect(await response.json()).toMatchObject({
        year: 2024,
        physical_property_id: property.physical_property_id,
        land_value: "25000.00",
        building_value: "50000.00",
        total_value: "75000.00",
      });
    });
  });
});
