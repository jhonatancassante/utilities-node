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

describe("PATCH /api/v1/admin/real-estate-properties/[id]", () => {
  describe("Usuário anônimo", () => {
    test("Alterando um imóvel", async () => {
      const record = await realEstateProperty.create(createPropertyInput());

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties/${record.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ owner_name: "Novo proprietário" }),
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "update:real_estate_property".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Alterando um imóvel com apenas a feature de leitura", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:real_estate_property",
      ]);
      const record = await realEstateProperty.create(createPropertyInput());

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties/${record.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ owner_name: "Novo proprietário" }),
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "update:real_estate_property".',
        status_code: 403,
      });
    });

    test("Alterando um imóvel", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:real_estate_property",
      ]);
      const record = await realEstateProperty.create(
        createPropertyInput({ physical_property_id: 20001 }),
      );

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties/${record.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({
            owner_name: "Novo proprietário",
            built_area: 125.75,
          }),
        },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        // O registro como sai no JSON, sem o campo interno `deleted_at`.
        ...JSON.parse(JSON.stringify({ ...record, deleted_at: undefined })),
        owner_name: "Novo proprietário",
        built_area: "125.75",
        updated_at: responseBody.updated_at,
      });
      expect(responseBody.updated_at > record.updated_at.toISOString()).toBe(
        true,
      );

      const stored = await realEstateProperty.findOneById(record.id);
      expect(stored).toMatchObject({
        owner_name: "Novo proprietário",
        built_area: "125.75",
        land_area: "250.50",
      });
    });

    test("Limpando a fração ideal, que volta a ser a área do terreno", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:real_estate_property",
      ]);
      const record = await realEstateProperty.create(
        createPropertyInput({
          physical_property_id: 20002,
          ideal_fraction: 80,
        }),
      );

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties/${record.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ ideal_fraction: null }),
        },
      );
      expect(response.status).toBe(200);
      expect((await response.json()).ideal_fraction).toBe("250.50");
    });

    test("Alterando só a área, que não muda a fração ideal", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:real_estate_property",
      ]);
      const record = await realEstateProperty.create(
        createPropertyInput({
          physical_property_id: 20010,
          ideal_fraction: 80,
        }),
      );

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties/${record.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ land_area: 300 }),
        },
      );
      expect(response.status).toBe(200);
      expect(await response.json()).toMatchObject({
        land_area: "300.00",
        ideal_fraction: "80.00",
      });
    });

    test("Com ano e código de outro cadastro anual", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:real_estate_property",
      ]);
      const input = { physical_property_id: 20011, annual: true };
      await realEstateProperty.create(
        createPropertyInput({ ...input, year: 2025 }),
      );
      const record = await realEstateProperty.create(
        createPropertyInput({ ...input, year: 2024 }),
      );

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties/${record.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ year: 2025 }),
        },
      );
      expect(response.status).toBe(409);
      expect(await response.json()).toEqual({
        name: "ConflictError",
        message:
          "Já existe um cadastro para este código de imóvel. Para alterá-lo, pesquise o registro e utilize a opção Alterar.",
        action: "Cancele o cadastro e localize o imóvel existente na listagem.",
        status_code: 409,
      });
    });

    test("Com caractere nulo no texto", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:real_estate_property",
      ]);
      const record = await realEstateProperty.create(
        createPropertyInput({ physical_property_id: 20012 }),
      );

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties/${record.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ owner_name: "Nome\u0000" }),
        },
      );
      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "Os dados enviados contêm caracteres inválidos.",
        action: "Remova os caracteres especiais e tente novamente.",
        status_code: 400,
      });
    });

    test("Sem nenhum campo", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:real_estate_property",
      ]);
      const record = await realEstateProperty.create(
        createPropertyInput({ physical_property_id: 20003 }),
      );

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties/${record.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({}),
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "Nenhum dado foi informado para atualização.",
        action: "Informe ao menos um campo que deseja alterar.",
        status_code: 400,
      });
    });

    test("Com ID inexistente", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:real_estate_property",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties/99999999-9999-4999-8999-999999999999`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ owner_name: "Novo proprietário" }),
        },
      );
      expect(response.status).toBe(404);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "NotFoundError",
        message: "O imóvel informado não foi encontrado.",
        action: "Atualize a lista e tente novamente.",
        status_code: 404,
      });
    });
  });
});
