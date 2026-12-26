import orchestrator from "tests/orchestrator.js";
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
  describe("Usuário sem permissão", () => {
    test("Rejeitando usuário sem a feature correspondente", async () => {
      const sessionObject = await createSessionWithFeatures([]);
      const response = await fetch(collectionEndpoint(), {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });
      expect(response.status).toBe(403);
    });
  });

  describe("Usuário com permissão", () => {
    test("Consultando imóveis ativos com saída filtrada", async () => {
      const sessionObject = await createSessionWithFeatures([
        "read:real_estate_property",
      ]);
      const created = await realEstateProperty.create(createPropertyInput());
      const removed = await realEstateProperty.create(
        createPropertyInput({
          physical_property_id: 12346,
          physical_registration: "001.002.004",
          ctm: "01.002.004.0001",
        }),
      );
      await realEstateProperty.delete(removed.id);

      const response = await fetch(collectionEndpoint(), {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });
      expect(response.status).toBe(200);
      const body = await response.json();
      expect(body.total).toBe(1);
      expect(body.records[0].id).toBe(created.id);
      expect(body.records[0]).not.toHaveProperty("deleted_at");
      expect(body.records[0]).toHaveProperty("physical_registration");
    });

    test("Paginando, filtrando e ordenando no servidor", async () => {
      const sessionObject = await createSessionWithFeatures([
        "read:real_estate_property",
      ]);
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
      const list = async (query) => {
        const response = await fetch(`${collectionEndpoint()}?${query}`, {
          headers: { Cookie: `session_id=${sessionObject.token}` },
        });
        return { status: response.status, ...(await response.json()) };
      };
      const ids = (page) =>
        page.records.map((record) => record.physical_property_id - 70000);

      const firstPage = await list(
        "year=2020&annual=false&page_size=3&sort=property_number&direction=desc",
      );
      expect(ids(firstPage)).toEqual([4, 3, 2]);
      expect(firstPage).toMatchObject({ total: 4, page: 1 });
      expect(firstPage.years).toEqual([2026, 2020]);

      // Uma página que não existe mais volta para a última.
      const lastPage = await list(
        "year=2020&annual=false&page_size=3&page=9&sort=property_number&direction=desc",
      );
      expect(ids(lastPage)).toEqual([1]);
      expect(lastPage.page).toBe(2);

      expect(ids(await list("search=070.005"))).toEqual([5]);
      expect((await list("sort=deleted_at")).status).toBe(400);
      expect((await list("page_size=501")).status).toBe(400);
    });
  });
});
