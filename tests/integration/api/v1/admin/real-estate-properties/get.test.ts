import orchestrator from "@/tests/orchestrator.ts";
import database from "@/infra/database.ts";
import realEstateProperty from "@/models/real-estate-property.ts";
import type { RealEstatePropertyItem, RecordsPage } from "@/lib/client/api.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

beforeEach(async () => {
  await database.query(`
    DELETE FROM
      real_estate_properties
  ;`);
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

describe("GET /api/v1/admin/real-estate-properties", () => {
  describe("Usuário anônimo", () => {
    test("Consultando os imóveis", async () => {
      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties`,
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
    test("Consultando os imóveis", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties`,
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
    test("Consultando os imóveis ativos com saída filtrada", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:real_estate_property",
      ]);
      const created = await realEstateProperty.create(createPropertyInput());
      const removed = await realEstateProperty.create(
        createPropertyInput({ physical_property_id: 12346 }),
      );
      await realEstateProperty.delete(removed.id);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        total: 1,
        page: 1,
        years: [2026],
        latest_exercise: 2026,
        // O registro como sai no JSON, sem o campo interno `deleted_at`.
        records: [
          JSON.parse(JSON.stringify({ ...created, deleted_at: undefined })),
        ],
      });
    });

    test("Paginando, filtrando, pesquisando e ordenando no servidor", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:real_estate_property",
      ]);
      await realEstateProperty.create(createPropertyInput());
      for (let index = 1; index <= 5; index++) {
        await realEstateProperty.create(
          createPropertyInput({
            year: 2020,
            annual: index === 5,
            physical_property_id: 70000 + index,
            physical_registration: `070.00${index}`,
            property_number: index === 1 ? null : index,
          }),
        );
      }
      const list = async (query: string) => {
        const response = await fetch(
          `${orchestrator.API_URL}/admin/real-estate-properties?${query}`,
          {
            headers: { Cookie: `session_id=${session.token}` },
          },
        );
        expect(response.status).toBe(200);
        return response.json();
      };
      const ids = (page: RecordsPage<RealEstatePropertyItem>) =>
        page.records.map((record) => record.physical_property_id - 70000);

      const firstPage = await list(
        "year=2020&annual=false&page_size=3&sort=property_number&direction=desc",
      );
      expect(ids(firstPage)).toEqual([4, 3, 2]);
      expect(firstPage).toMatchObject({
        total: 4,
        page: 1,
        years: [2026, 2020],
      });

      // Uma página que não existe mais volta para a última.
      const lastPage = await list(
        "year=2020&annual=false&page_size=3&page=9&sort=property_number&direction=desc",
      );
      expect(ids(lastPage)).toEqual([1]);
      expect(lastPage.page).toBe(2);

      expect(ids(await list("search=070.005"))).toEqual([5]);
    });

    test("Ordenando por uma coluna não permitida", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:real_estate_property",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties?sort=deleted_at`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "A listagem não pode ser ordenada por esta coluna.",
        action: expect.stringContaining(
          "Use uma das colunas: year, physical_property_id",
        ),
        status_code: 400,
      });
    });

    test("Com o tamanho da página acima do limite", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:real_estate_property",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties?page_size=501`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message:
          "O parâmetro page_size deve ser um número inteiro entre 1 e 500.",
        action: "Revise os filtros da listagem e tente novamente.",
        status_code: 400,
      });
    });
  });
});
