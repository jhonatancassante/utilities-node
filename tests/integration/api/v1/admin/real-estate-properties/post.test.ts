import { version as uuidVersion } from "uuid";

import orchestrator from "@/tests/orchestrator.ts";
import realEstateProperty from "@/models/real-estate-property.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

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
    test("Cadastrando um imóvel", async () => {
      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(createPropertyInput()),
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "create:real_estate_property".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Cadastrando um imóvel com apenas a feature de leitura", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:real_estate_property",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify(createPropertyInput()),
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "create:real_estate_property".',
        status_code: 403,
      });
    });

    test("Cadastrando um imóvel e filtrando a resposta", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:real_estate_property",
      ]);
      const input = createPropertyInput({
        land_sector: "0001",
        ctm: "13.00564.0228",
      });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify(input),
        },
      );
      expect(response.status).toBe(201);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        ...input,
        id: responseBody.id,
        property_block: null,
        property_lots: null,
        land_area: "250.50",
        built_area: "100.00",
        promissory_buyer: null,
        property_number: null,
        property_complement: null,
        construction_type: null,
        ideal_fraction: "250.50",
        points: null,
        annual: false,
        created_at: responseBody.created_at,
        updated_at: responseBody.updated_at,
      });
      expect(uuidVersion(responseBody.id)).toBe(4);
      expect(Date.parse(responseBody.created_at)).not.toBeNaN();
      expect(Date.parse(responseBody.updated_at)).not.toBeNaN();

      const stored = await realEstateProperty.findOneById(responseBody.id);
      expect(stored.physical_property_id).toBe(12345);
      expect(stored.owner_name).toBe("Proprietário de teste");
    });

    test("Normalizando o CTM, a inscrição física e o agrupamento", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:real_estate_property",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify(
            createPropertyInput({
              physical_property_id: 12348,
              ctm: "13.005.640.228",
              physical_registration: "1300564022801",
              grouping: "p",
            }),
          ),
        },
      );
      expect(response.status).toBe(201);
      expect(await response.json()).toMatchObject({
        ctm: "13.00564.0228",
        physical_registration: "13.00564.0228.01",
        grouping: "P",
      });
    });

    test("Preenchendo a fração ideal com a área do terreno quando não informada", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:real_estate_property",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify(
            createPropertyInput({
              physical_property_id: 12347,
              ideal_fraction: null,
              land_area: 375.25,
            }),
          ),
        },
      );
      expect(response.status).toBe(201);
      expect(await response.json()).toMatchObject({
        land_area: "375.25",
        ideal_fraction: "375.25",
      });
    });

    test("Mantendo a fração ideal informada", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:real_estate_property",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify(
            createPropertyInput({
              physical_property_id: 12349,
              ideal_fraction: 80.5,
              land_area: 375.25,
            }),
          ),
        },
      );
      expect(response.status).toBe(201);
      expect(await response.json()).toMatchObject({
        land_area: "375.25",
        ideal_fraction: "80.50",
      });
    });

    test("Com bairro de 70 caracteres", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:real_estate_property",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify(
            createPropertyInput({
              physical_property_id: 12350,
              property_neighborhood: "B".repeat(70),
            }),
          ),
        },
      );
      expect(response.status).toBe(201);
      expect((await response.json()).property_neighborhood).toBe(
        "B".repeat(70),
      );
    });

    test("Com bairro acima de 70 caracteres", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:real_estate_property",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify(
            createPropertyInput({ property_neighborhood: "B".repeat(71) }),
          ),
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message:
          "O campo property_neighborhood deve ser um texto válido de até 70 caracteres.",
        action: "Revise o texto informado.",
        status_code: 400,
      });
    });

    test("Sem um campo obrigatório", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:real_estate_property",
      ]);
      const input: Partial<ReturnType<typeof createPropertyInput>> =
        createPropertyInput();
      delete input.owner_name;

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify(input),
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "Os campos obrigatórios não foram informados: owner_name.",
        action: "Preencha os dados cadastrais obrigatórios do imóvel.",
        status_code: 400,
      });
    });

    test("Atualizando o cadastro atualizado que já existe, mesmo em outro ano", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:real_estate_property",
      ]);
      const existing = await realEstateProperty.create(
        createPropertyInput({ physical_property_id: 41001, annual: false }),
      );

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify(
            createPropertyInput({
              physical_property_id: 41001,
              year: 2027,
              owner_name: "Proprietário atualizado",
              annual: false,
            }),
          ),
        },
      );
      expect(response.status).toBe(201);

      const responseBody = await response.json();

      expect(responseBody).toMatchObject({
        id: existing.id,
        year: 2027,
        owner_name: "Proprietário atualizado",
      });
      expect(responseBody.updated_at > existing.updated_at.toISOString()).toBe(
        true,
      );
    });

    test("Com um cadastro anual que já existe no mesmo ano", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:real_estate_property",
      ]);
      await realEstateProperty.create(
        createPropertyInput({ physical_property_id: 41002, annual: true }),
      );

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify(
            createPropertyInput({ physical_property_id: 41002, annual: true }),
          ),
        },
      );
      expect(response.status).toBe(409);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ConflictError",
        message:
          "Já existe um cadastro para este código de imóvel. Para alterá-lo, pesquise o registro e utilize a opção Alterar.",
        action: "Cancele o cadastro e localize o imóvel existente na listagem.",
        status_code: 409,
      });
    });
  });
});
