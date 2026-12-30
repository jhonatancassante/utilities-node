import database from "@/infra/database.ts";
import assessedValue from "@/models/assessed-value.ts";
import realEstateProperty from "@/models/real-estate-property.ts";
import orchestrator from "@/tests/orchestrator.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

function calculate(sessionToken: string | null, body: unknown) {
  return fetch(`${orchestrator.API_URL}/certificates/calculate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(sessionToken && { Cookie: `session_id=${sessionToken}` }),
    },
    body: JSON.stringify(body),
  });
}

describe("POST /api/v1/certificates/calculate", () => {
  describe("Usuário anônimo", () => {
    test("Calculando o valor venal", async () => {
      const response = await calculate(null, { physical_property_id: 987654 });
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

  describe("Usuário padrão", () => {
    test("Sem a feature correspondente", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);

      const response = await calculate(session.token, {
        physical_property_id: 987654,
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
    test("Calculando o valor venal sem emitir a certidão", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:certificate",
      ]);
      await realEstateProperty.create({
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
        land_sector: "1",
        property_street: "Rua de Teste",
      });
      await assessedValue.create({
        year: 2026,
        sector_1: 200,
        residential_medium: 1200,
      });

      const response = await calculate(session.token, {
        physical_property_id: 987654,
        year: 2026,
      });
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        year: 2026,
        physical_property_id: 987654,
        physical_registration: "001.002.003",
        owner_name: "Proprietário de teste",
        // Sem compromissário, vale o nome do proprietário.
        promissory_buyer: "Proprietário de teste",
        property_street: "Rua de Teste",
        property_number: null,
        property_neighborhood: "Centro",
        property_block: null,
        property_lots: null,
        property_complement: null,
        owner_rg: null,
        land_area: 250,
        built_area: 100,
        land_value: 50000,
        building_value: 120000,
        total_value: 170000,
      });

      const issued = await database.query(`
        SELECT
          id
        FROM
          certificates
      ;`);
      expect(issued.rowCount).toBe(0);
    });

    test("Com o cadastro atualizado lançado em outro ano", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:certificate",
      ]);
      await assessedValue.create({
        year: 2027,
        sector_1: 300,
        residential_medium: 1500,
      });

      const updated = await calculate(session.token, {
        physical_property_id: 987654,
        year: 2027,
      });
      expect(updated.status).toBe(200);
      expect(await updated.json()).toMatchObject({
        year: 2027,
        land_value: 75000,
        building_value: 150000,
        total_value: 225000,
      });

      // O lançamento anual continua preso ao ano.
      const annual = await calculate(session.token, {
        physical_property_id: 987654,
        year: 2027,
        is_updated: false,
      });
      expect(annual.status).toBe(404);
    });

    test("Com o lançamento anual do exercício ou, sem ele, o do ano corrente", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:certificate",
      ]);
      const currentYear = Number(
        new Intl.DateTimeFormat("en-US", {
          timeZone: "America/Sao_Paulo",
          year: "numeric",
        }).format(new Date()),
      );
      const createAnnualProperty = (year: number, landArea: number) =>
        realEstateProperty.create({
          year,
          annual: true,
          physical_property_id: 987655,
          physical_registration: "001.002.004",
          ctm: "01.002.003.0002",
          ctm_count: 1,
          grouping: "I",
          land_area: landArea,
          property_neighborhood: "Centro",
          owner_name: "Proprietário de teste",
          land_sector: "1",
          property_street: "Rua de Teste",
        });
      const calculateAnnual = async () => {
        const response = await calculate(session.token, {
          physical_property_id: 987655,
          year: 2024,
          is_updated: false,
        });
        expect(response.status).toBe(200);
        return response.json();
      };
      await assessedValue.create({ year: 2024, sector_1: 100 });

      await createAnnualProperty(currentYear, 300);
      expect((await calculateAnnual()).land_value).toBe(30000);

      await createAnnualProperty(2024, 200);
      expect((await calculateAnnual()).land_value).toBe(20000);
    });

    test("Com corpo que não é um objeto", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:certificate",
      ]);

      const response = await calculate(session.token, null);
      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "Os dados do cálculo devem ser enviados em um objeto.",
        action: "Envie um objeto com o código físico do imóvel e o exercício.",
        status_code: 400,
      });
    });

    test("Com imóvel inexistente", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:certificate",
      ]);

      const response = await calculate(session.token, {
        physical_property_id: 1,
        year: 2026,
      });
      expect(response.status).toBe(404);
      expect(await response.json()).toEqual({
        name: "NotFoundError",
        message:
          "O imóvel não foi encontrado no exercício solicitado nem no cadastro do ano corrente.",
        action:
          "Confira o código físico informado e verifique se o imóvel está cadastrado.",
        status_code: 404,
      });
    });

    test.each([
      [
        "código físico ausente",
        {},
        "O código físico do imóvel deve ser um número inteiro positivo.",
        "Informe um código físico válido.",
      ],
      [
        "código físico maior que o limite do banco",
        { physical_property_id: 2147483648, year: 2026 },
        "O código físico do imóvel deve ser um número inteiro positivo.",
        "Informe um código físico válido.",
      ],
      [
        "exercício inválido",
        { physical_property_id: 987654, year: 0 },
        "O exercício da certidão deve ser um ano válido.",
        "Informe um exercício entre 1 e 9999.",
      ],
      [
        "`is_updated` que não é booleano",
        { physical_property_id: 987654, year: 2026, is_updated: "sim" },
        "A opção Atualizado deve ser verdadeira ou falsa.",
        "Informe true para utilizar o cadastro atualizado ou false para utilizar o lançamento anual.",
      ],
    ])("Com %s", async (_, body, message, action) => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:certificate",
      ]);

      const response = await calculate(session.token, body);
      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({
        name: "ValidationError",
        message,
        action,
        status_code: 400,
      });
    });
  });
});
