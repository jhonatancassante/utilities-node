import orchestrator from "@/tests/orchestrator.js";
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

describe("GET /api/v1/admin/real-estate-properties/[id]", () => {
  describe("Usuário anônimo", () => {
    test("Consultando um imóvel", async () => {
      const record = await realEstateProperty.create(createPropertyInput());

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties/${record.id}`,
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "read:real_estate_property".',
        status_code: 403,
      });
    });
  });

  describe("Usuário padrão", () => {
    test("Consultando um imóvel", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);
      const record = await realEstateProperty.create(createPropertyInput());

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties/${record.id}`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "read:real_estate_property".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Consultando um imóvel com saída filtrada", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:real_estate_property",
      ]);
      const record = await realEstateProperty.create(createPropertyInput());

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties/${record.id}`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        // O registro como sai no JSON, sem o campo interno `deleted_at`.
        ...JSON.parse(JSON.stringify({ ...record, deleted_at: undefined })),
        physical_registration: "001.002.003",
      });
    });

    test("Com ID inexistente", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:real_estate_property",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties/99999999-9999-4999-8999-999999999999`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(404);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "NotFoundError",
        message: "O imóvel informado não foi encontrado.",
        action: "Verifique o ID e tente novamente.",
        status_code: 404,
      });
    });
  });
});
