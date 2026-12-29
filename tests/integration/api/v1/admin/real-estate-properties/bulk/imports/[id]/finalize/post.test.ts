import orchestrator from "@/tests/orchestrator.ts";
import database from "@/infra/database.ts";
import realEstateProperty from "@/models/real-estate-property.ts";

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

// Importação com um registro por lote; `missingChunks` deixa os últimos de fora.
async function createImport(
  user: { id: string },
  records: object[],
  { missingChunks = 0 } = {},
) {
  const { id } = await realEstateProperty.createImport({
    userId: user.id,
    totalRecords: records.length,
    totalChunks: records.length,
  });
  for (let index = 0; index < records.length - missingChunks; index++) {
    await realEstateProperty.addImportChunk({
      importId: id,
      userId: user.id,
      chunkIndex: index,
      records: [records[index]],
    });
  }
  return id;
}

async function finalizeImport(
  importId: string,
  session: { token: string },
  overwriteExisting = false,
) {
  return fetch(
    `${orchestrator.API_URL}/admin/real-estate-properties/bulk/imports/${importId}/finalize`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: `session_id=${session.token}`,
      },
      body: JSON.stringify({ overwriteExisting }),
    },
  );
}

async function listProperties(annual: boolean) {
  const result = await database.query({
    text: `
      SELECT
        id,
        YEAR,
        physical_property_id,
        owner_name,
        promissory_buyer,
        land_area,
        ideal_fraction
      FROM
        real_estate_properties
      WHERE
        annual = $1
        AND deleted_at IS NULL
      ORDER BY
        YEAR,
        physical_property_id
    ;`,
    values: [annual],
  });
  return result.rows;
}

describe("POST /api/v1/admin/real-estate-properties/bulk/imports/[id]/finalize", () => {
  describe("Usuário anônimo", () => {
    test("Finalizando uma importação", async () => {
      const importId = await createImport(await orchestrator.createUser(), [
        createPropertyInput(),
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties/bulk/imports/${importId}/finalize`,
        { method: "POST" },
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
      expect(await listProperties(false)).toEqual([]);
    });
  });

  describe("Usuário privilegiado", () => {
    test("Finalizando uma importação com apenas a feature de leitura", async () => {
      const { user, session } = await orchestrator.createUserWithFeatures([
        "read:real_estate_property",
      ]);
      const importId = await createImport(user, [createPropertyInput()]);

      const response = await finalizeImport(importId, session);
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "create:real_estate_property".',
        status_code: 403,
      });
      expect(await listProperties(false)).toEqual([]);
    });

    test("Mesclando o cadastro atualizado depois da confirmação, sem tocar no anual", async () => {
      const { user, session } = await orchestrator.createUserWithFeatures([
        "create:real_estate_property",
      ]);
      await realEstateProperty.create(
        createPropertyInput({ physical_property_id: 52001, annual: false }),
      );
      const existing = await realEstateProperty.create(
        createPropertyInput({
          physical_property_id: 52003,
          promissory_buyer: "Compromissário antigo",
          annual: false,
        }),
      );
      const annualRecord = await realEstateProperty.create(
        createPropertyInput({ physical_property_id: 52003, annual: true }),
      );
      const importId = await createImport(user, [
        createPropertyInput({
          physical_property_id: 52002,
          annual: false,
          land_area: 420,
          ideal_fraction: null,
        }),
        createPropertyInput({
          physical_property_id: 52003,
          owner_name: "Proprietário novo",
          promissory_buyer: null,
          annual: false,
        }),
      ]);

      const response = await finalizeImport(importId, session);
      expect(response.status).toBe(409);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ConflictError",
        message:
          "No cadastro atualizado, 1 imóvel(is) do arquivo já existe(m) e será(ão) atualizado(s), e 1 será(ão) incluído(s). Os imóveis que não estão no arquivo não mudam.",
        action:
          "Escolha Continuar para atualizar os existentes ou Cancelar para interromper a importação.",
        status_code: 409,
      });
      expect(
        (await listProperties(false)).map(
          (record) => record.physical_property_id,
        ),
      ).toEqual([52001, 52003]);

      const confirmedResponse = await finalizeImport(importId, session, true);
      expect(confirmedResponse.status).toBe(201);
      expect(await confirmedResponse.json()).toEqual({ importedCount: 2 });

      expect(await listProperties(false)).toMatchObject([
        // 52001 está só no banco e não muda.
        { physical_property_id: 52001, owner_name: "Proprietário de teste" },
        // Sem fração ideal no arquivo, vale a área do terreno.
        { physical_property_id: 52002, ideal_fraction: "420.00" },
        {
          id: existing.id,
          physical_property_id: 52003,
          owner_name: "Proprietário novo",
          promissory_buyer: null,
        },
      ]);
      expect(await listProperties(true)).toMatchObject([
        { id: annualRecord.id, owner_name: "Proprietário de teste" },
      ]);
    });

    test("Sobrescrevendo o cadastro anual depois da confirmação, sem reenviar os lotes", async () => {
      const { user, session } = await orchestrator.createUserWithFeatures([
        "create:real_estate_property",
      ]);
      const existing = await realEstateProperty.create(
        createPropertyInput({ physical_property_id: 52005, annual: true }),
      );
      const importId = await createImport(user, [
        createPropertyInput({
          physical_property_id: 52005,
          owner_name: "Proprietário novo",
          annual: true,
        }),
      ]);

      const response = await finalizeImport(importId, session);
      expect(response.status).toBe(409);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ConflictError",
        message:
          "No cadastro anual, 1 imóvel(is) do arquivo já existe(m) e será(ão) atualizado(s), e 0 será(ão) incluído(s). Os imóveis que não estão no arquivo não mudam.",
        action:
          "Escolha Continuar para atualizar os existentes ou Cancelar para interromper a importação.",
        status_code: 409,
      });

      const confirmedResponse = await finalizeImport(importId, session, true);
      expect(confirmedResponse.status).toBe(201);
      expect(await confirmedResponse.json()).toEqual({ importedCount: 1 });
      expect(await listProperties(true)).toMatchObject([
        { id: existing.id, owner_name: "Proprietário novo" },
      ]);
    });

    test.each([true, false])(
      "Lançando um exercício novo no anual e no atualizado, com annual=%s no arquivo",
      async (annual) => {
        const { user, session } = await orchestrator.createUserWithFeatures([
          "create:real_estate_property",
        ]);
        for (const existingAnnual of [true, false]) {
          await realEstateProperty.create(
            createPropertyInput({
              physical_property_id: 53001,
              annual: existingAnnual,
            }),
          );
        }
        const importId = await createImport(
          user,
          [53002, 53003].map((id) =>
            createPropertyInput({
              year: 2027,
              physical_property_id: id,
              annual,
            }),
          ),
        );

        const response = await finalizeImport(importId, session);
        expect(response.status).toBe(409);

        const responseBody = await response.json();

        expect(responseBody).toEqual({
          name: "ConflictError",
          message:
            "O exercício 2027 ainda não foi lançado e será gravado no anual e no atualizado. Os 1 imóvel(is) do cadastro atualizado atual serão substituídos pelos 2 do arquivo. Os cadastros anuais dos outros anos não mudam.",
          action:
            "Escolha Continuar para lançar o exercício ou Cancelar para interromper a importação.",
          status_code: 409,
        });
        expect(await listProperties(false)).toMatchObject([
          { year: 2026, physical_property_id: 53001 },
        ]);

        const confirmedResponse = await finalizeImport(importId, session, true);
        expect(confirmedResponse.status).toBe(201);
        expect(await confirmedResponse.json()).toEqual({ importedCount: 2 });

        const updatedRecords = await listProperties(false);
        expect(updatedRecords).toMatchObject([
          { year: 2027, physical_property_id: 53002 },
          { year: 2027, physical_property_id: 53003 },
        ]);
        // O histórico anual continua, e o novo é igual ao atualizado.
        const [history, ...newRecords] = await listProperties(true);
        expect(history).toMatchObject({
          year: 2026,
          physical_property_id: 53001,
        });
        expect(newRecords).toEqual(
          updatedRecords.map((record) => ({
            ...record,
            id: expect.any(String),
          })),
        );
      },
    );

    test("Lançando o exercício novo mesmo com um imóvel avulso já cadastrado nele", async () => {
      const { user, session } = await orchestrator.createUserWithFeatures([
        "create:real_estate_property",
      ]);
      for (const [id, year] of [
        [54001, 2026],
        [54002, 2026],
        [54003, 2027],
      ]) {
        await realEstateProperty.create(
          createPropertyInput({
            physical_property_id: id,
            year,
            annual: false,
          }),
        );
      }
      const importId = await createImport(user, [
        createPropertyInput({
          year: 2027,
          physical_property_id: 54001,
          annual: true,
        }),
      ]);

      const response = await finalizeImport(importId, session, true);
      expect(response.status).toBe(201);
      for (const annual of [true, false]) {
        expect(await listProperties(annual)).toMatchObject([
          { year: 2027, physical_property_id: 54001 },
        ]);
      }
    });

    test("Lançando o anual e o atualizado sem confirmação quando o banco está vazio", async () => {
      const { user, session } = await orchestrator.createUserWithFeatures([
        "create:real_estate_property",
      ]);
      const importId = await createImport(user, [
        createPropertyInput({ physical_property_id: 53004, annual: true }),
      ]);

      const response = await finalizeImport(importId, session);
      expect(response.status).toBe(201);
      expect(await response.json()).toEqual({ importedCount: 1 });

      for (const annual of [true, false]) {
        expect(await listProperties(annual)).toMatchObject([
          { year: 2026, physical_property_id: 53004 },
        ]);
      }
    });

    test("Mantendo o atualizado ao lançar um ano antigo no anual", async () => {
      const { user, session } = await orchestrator.createUserWithFeatures([
        "create:real_estate_property",
      ]);
      await realEstateProperty.create(
        createPropertyInput({ physical_property_id: 53005, annual: false }),
      );
      const importId = await createImport(user, [
        createPropertyInput({
          year: 2020,
          physical_property_id: 53006,
          annual: true,
        }),
      ]);

      const response = await finalizeImport(importId, session);
      expect(response.status).toBe(201);
      expect(await response.json()).toEqual({ importedCount: 1 });

      expect(await listProperties(true)).toMatchObject([
        { year: 2020, physical_property_id: 53006 },
      ]);
      expect(await listProperties(false)).toMatchObject([
        { year: 2026, physical_property_id: 53005 },
      ]);
    });

    test("Com um lote ausente", async () => {
      const { user, session } = await orchestrator.createUserWithFeatures([
        "create:real_estate_property",
      ]);
      const importId = await createImport(
        user,
        [
          createPropertyInput({ physical_property_id: 52004 }),
          createPropertyInput({ physical_property_id: 52006 }),
        ],
        { missingChunks: 1 },
      );

      const response = await finalizeImport(importId, session);
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "A importação ainda não recebeu todos os lotes esperados.",
        action: "Reenvie os lotes pendentes antes de finalizar.",
        status_code: 400,
      });
      expect(await listProperties(false)).toEqual([]);
    });

    test("Com o mesmo imóvel repetido em lotes diferentes", async () => {
      const { user, session } = await orchestrator.createUserWithFeatures([
        "create:real_estate_property",
      ]);
      const importId = await createImport(user, [
        createPropertyInput(),
        createPropertyInput(),
      ]);

      const response = await finalizeImport(importId, session, true);
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "O arquivo contém códigos de imóvel repetidos.",
        action: "Corrija os registros duplicados no arquivo e tente novamente.",
        status_code: 400,
      });
      expect(await listProperties(false)).toEqual([]);
    });

    test("Misturando imóveis do anual e do atualizado", async () => {
      const { user, session } = await orchestrator.createUserWithFeatures([
        "create:real_estate_property",
      ]);
      const importId = await createImport(user, [
        createPropertyInput({ physical_property_id: 52007, annual: true }),
        createPropertyInput({ physical_property_id: 52008, annual: false }),
      ]);

      const response = await finalizeImport(importId, session, true);
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message:
          "Todos os imóveis da importação devem ter a mesma situação de atualização.",
        action:
          "Confira o campo Atualizado e gere novamente a prévia do arquivo.",
        status_code: 400,
      });
      expect(await listProperties(true)).toEqual([]);
    });

    test("Finalizando a importação de outra conta", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:real_estate_property",
      ]);
      const importId = await createImport(await orchestrator.createUser(), [
        createPropertyInput(),
      ]);

      const response = await finalizeImport(importId, session);
      expect(response.status).toBe(404);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "NotFoundError",
        message: "A sessão de importação não foi encontrada ou expirou.",
        action: "Inicie uma nova importação do arquivo.",
        status_code: 404,
      });
      expect(await listProperties(false)).toEqual([]);
    });
  });
});
