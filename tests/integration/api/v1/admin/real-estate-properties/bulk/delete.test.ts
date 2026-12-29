import orchestrator from "@/tests/orchestrator.ts";
import realEstateProperty from "@/models/real-estate-property.ts";
import type { RealEstatePropertyItem } from "@/lib/client/api.ts";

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

describe("DELETE /api/v1/admin/real-estate-properties/bulk", () => {
  describe("Usuário anônimo", () => {
    test("Excluindo imóveis", async () => {
      const record = await realEstateProperty.create(createPropertyInput());

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties/bulk`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ids: [record.id] }),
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
  });

  describe("Usuário privilegiado", () => {
    test("Excluindo imóveis com apenas a feature de leitura", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:real_estate_property",
      ]);
      const record = await realEstateProperty.create(createPropertyInput());

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties/bulk`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ ids: [record.id] }),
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

    test("Excluindo vários imóveis em uma única operação", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "delete:real_estate_property",
      ]);
      const first = await realEstateProperty.create(
        createPropertyInput({ physical_property_id: 30001 }),
      );
      const second = await realEstateProperty.create(
        createPropertyInput({ physical_property_id: 30002 }),
      );

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties/bulk`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ ids: [first.id, second.id] }),
        },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toHaveLength(2);
      expect(responseBody).toEqual(
        expect.arrayContaining(
          [first, second].map((record) => ({
            // O registro como sai no JSON, sem o campo interno `deleted_at`.
            ...JSON.parse(JSON.stringify({ ...record, deleted_at: undefined })),
            updated_at: expect.any(String),
          })),
        ),
      );
      expect(
        responseBody.every(
          (item: RealEstatePropertyItem) =>
            item.updated_at > second.updated_at.toISOString(),
        ),
      ).toBe(true);
      for (const record of [first, second]) {
        await expect(realEstateProperty.findOneById(record.id)).rejects.toThrow(
          "O imóvel informado não foi encontrado.",
        );
      }
    });

    test("Com um dos IDs inexistente, sem excluir nada", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "delete:real_estate_property",
      ]);
      const record = await realEstateProperty.create(
        createPropertyInput({ physical_property_id: 30003 }),
      );

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties/bulk`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({
            ids: [record.id, "99999999-9999-4999-8999-999999999999"],
          }),
        },
      );
      expect(response.status).toBe(404);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "NotFoundError",
        message:
          "Um ou mais imóveis selecionados não foram encontrados ou já foram excluídos.",
        action: "Atualize a listagem e confira os registros selecionados.",
        status_code: 404,
      });
      expect((await realEstateProperty.findOneById(record.id)).id).toBe(
        record.id,
      );
    });

    test("Com a seleção vazia", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "delete:real_estate_property",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties/bulk`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ ids: [] }),
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "A exclusão em lote deve conter entre 1 e 500 IDs únicos.",
        action: "Revise a seleção de imóveis e tente novamente.",
        status_code: 400,
      });
    });
  });
});
