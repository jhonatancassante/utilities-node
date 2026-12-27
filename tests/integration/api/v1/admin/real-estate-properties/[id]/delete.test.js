import orchestrator from "@/tests/orchestrator.js";
import database from "@/infra/database.js";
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

describe("DELETE /api/v1/admin/real-estate-properties/[id]", () => {
  describe("Usuário anônimo", () => {
    test("Excluindo um imóvel", async () => {
      const record = await realEstateProperty.create(createPropertyInput());

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties/${record.id}`,
        { method: "DELETE" },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "delete:real_estate_property".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Excluindo um imóvel com apenas a feature de leitura", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:real_estate_property",
      ]);
      const record = await realEstateProperty.create(createPropertyInput());

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties/${record.id}`,
        {
          method: "DELETE",
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "delete:real_estate_property".',
        status_code: 403,
      });
    });

    test("Excluindo logicamente um imóvel", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "delete:real_estate_property",
      ]);
      const record = await realEstateProperty.create(createPropertyInput());

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties/${record.id}`,
        {
          method: "DELETE",
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        // O registro como sai no JSON, sem o campo interno `deleted_at`.
        ...JSON.parse(JSON.stringify({ ...record, deleted_at: undefined })),
        updated_at: responseBody.updated_at,
      });
      expect(responseBody.updated_at > record.updated_at.toISOString()).toBe(
        true,
      );

      const result = await database.query({
        text: `
          SELECT
            deleted_at
          FROM
            real_estate_properties
          WHERE
            id = $1
        ;`,
        values: [record.id],
      });
      expect(result.rows).toEqual([{ deleted_at: expect.any(Date) }]);
    });

    test("Com um imóvel já excluído", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "delete:real_estate_property",
      ]);
      const record = await realEstateProperty.create(createPropertyInput());
      await realEstateProperty.delete(record.id);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties/${record.id}`,
        {
          method: "DELETE",
          headers: { Cookie: `session_id=${session.token}` },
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
