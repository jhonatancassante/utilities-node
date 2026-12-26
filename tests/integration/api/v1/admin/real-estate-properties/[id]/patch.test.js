import orchestrator from "tests/orchestrator.js";
import realEstateProperty from "@/models/real-estate-property.js";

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

      expect(responseBody).toMatchObject({
        id: record.id,
        owner_name: "Novo proprietário",
        built_area: "125.75",
        land_area: "250.50",
      });
      expect(responseBody).not.toHaveProperty("deleted_at");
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
