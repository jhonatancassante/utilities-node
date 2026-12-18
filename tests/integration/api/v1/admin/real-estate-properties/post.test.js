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

describe("POST /api/v1/admin/real-estate-properties", () => {
  describe("Usuário anônimo", () => {
    test("Normalizando o CTM para o formato 12.12345.1234", async () => {
      const record = await realEstateProperty.create(
        createPropertyInput({
          physical_property_id: 12348,
          ctm: "13.005.640.228",
        }),
      );
      expect(record.ctm).toBe("13.00564.0228");
    });

    test("Aceitando bairro com até 70 caracteres", async () => {
      const input = createPropertyInput({
        property_neighborhood: "B".repeat(70),
      });
      const record = await realEstateProperty.create(input);
      expect(record.property_neighborhood).toBe("B".repeat(70));
    });

    test("Rejeitando bairro com mais de 70 caracteres", async () => {
      await expect(
        realEstateProperty.create(
          createPropertyInput({
            property_neighborhood: "B".repeat(71),
          }),
        ),
      ).rejects.toThrow(
        "O campo property_neighborhood deve ser um texto válido de até 70 caracteres.",
      );
    });
  });

  describe("Usuário com permissão", () => {
    test("Cadastrando imóvel e filtrando a resposta", async () => {
      const sessionObject = await createSessionWithFeatures([
        "create:real_estate_property",
        "read:real_estate_property",
      ]);
      const input = createPropertyInput({ land_sector: "0001" });
      const response = await fetch(collectionEndpoint(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify(input),
      });
      expect(response.status).toBe(201);
      const body = await response.json();
      expect(body).toMatchObject({
        ...input,
        land_area: "250.50",
        built_area: "100.00",
      });
      expect(body.id).toBeDefined();
      expect(body).not.toHaveProperty("deleted_at");
    });

    test("Preenchendo a fração ideal com a área do terreno quando não informada", async () => {
      const sessionObject = await createSessionWithFeatures([
        "create:real_estate_property",
        "read:real_estate_property",
      ]);
      const response = await fetch(collectionEndpoint(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify(
          createPropertyInput({
            physical_property_id: 12347,
            ideal_fraction: null,
            land_area: 375.25,
          }),
        ),
      });
      expect(response.status).toBe(201);
      expect(await response.json()).toMatchObject({
        land_area: "375.25",
        ideal_fraction: "375.25",
      });
    });

    test("Rejeitando cadastro sem campo obrigatório", async () => {
      const sessionObject = await createSessionWithFeatures([
        "create:real_estate_property",
        "read:real_estate_property",
      ]);
      const input = createPropertyInput();
      delete input.owner_name;
      const response = await fetch(collectionEndpoint(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify(input),
      });
      expect(response.status).toBe(400);
    });

    test("Atualizando o cadastro annual=false pelo código físico", async () => {
      const sessionObject = await createSessionWithFeatures([
        "create:real_estate_property",
        "read:real_estate_property",
      ]);
      const first = await realEstateProperty.create(
        createPropertyInput({ physical_property_id: 41001, annual: false }),
      );
      const response = await fetch(collectionEndpoint(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify(
          createPropertyInput({
            physical_property_id: 41001,
            year: 2027,
            owner_name: "Proprietário atualizado",
            annual: false,
          }),
        ),
      });
      expect(response.status).toBe(201);
      const body = await response.json();
      expect(body.id).toBe(first.id);
      expect(body.year).toBe(2027);
      expect(body.owner_name).toBe("Proprietário atualizado");
    });

    test("Rejeitando cadastro annual=true quando o código físico e o ano já existem", async () => {
      const sessionObject = await createSessionWithFeatures([
        "create:real_estate_property",
        "read:real_estate_property",
      ]);
      await realEstateProperty.create(
        createPropertyInput({ physical_property_id: 41002, annual: true }),
      );
      const response = await fetch(collectionEndpoint(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify(
          createPropertyInput({
            physical_property_id: 41002,
            year: 2026,
            annual: true,
          }),
        ),
      });
      expect(response.status).toBe(409);
      expect(await response.json()).toMatchObject({
        name: "ConflictError",
      });
    });

    test("Excluindo fisicamente todos os annual=false antes da importação em lote", async () => {
      const sessionObject = await createSessionWithFeatures([
        "create:real_estate_property",
        "read:real_estate_property",
      ]);
      const previousCurrent = await realEstateProperty.create(
        createPropertyInput({ physical_property_id: 41003, annual: false }),
      );
      const annualRecord = await realEstateProperty.create(
        createPropertyInput({ physical_property_id: 41004, annual: true }),
      );
      const response = await fetch(bulkEndpoint(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify({
          records: [
            createPropertyInput({
              physical_property_id: 41005,
              annual: false,
            }),
          ],
        }),
      });
      expect(response.status).toBe(201);
      const deleted = await database.query({
        text: "SELECT id FROM real_estate_properties WHERE id = $1;",
        values: [previousCurrent.id],
      });
      expect(deleted.rowCount).toBe(0);
      await expect(
        realEstateProperty.findOneById(annualRecord.id),
      ).resolves.toBeDefined();
    });

    test("Solicitando confirmação e atualizando annual=true em lote", async () => {
      const sessionObject = await createSessionWithFeatures([
        "create:real_estate_property",
        "read:real_estate_property",
      ]);
      const existing = await realEstateProperty.create(
        createPropertyInput({
          physical_property_id: 41006,
          annual: true,
        }),
      );
      const records = [
        createPropertyInput({
          physical_property_id: 41006,
          owner_name: "Proprietário substituído",
          annual: true,
        }),
        createPropertyInput({
          physical_property_id: 41007,
          annual: true,
        }),
      ];
      const headers = {
        "Content-Type": "application/json",
        Cookie: `session_id=${sessionObject.token}`,
      };
      const firstResponse = await fetch(bulkEndpoint(), {
        method: "POST",
        headers,
        body: JSON.stringify({ records }),
      });
      expect(firstResponse.status).toBe(409);
      const confirmedResponse = await fetch(bulkEndpoint(), {
        method: "POST",
        headers,
        body: JSON.stringify({ records, overwriteExisting: true }),
      });
      expect(confirmedResponse.status).toBe(201);
      const body = await confirmedResponse.json();
      expect(body).toHaveLength(2);
      expect(body[0].id).toBe(existing.id);
      expect(body[0].owner_name).toBe("Proprietário substituído");
      expect(body.map((record) => record.physical_property_id)).toEqual([
        41006, 41007,
      ]);
    });
  });
});
