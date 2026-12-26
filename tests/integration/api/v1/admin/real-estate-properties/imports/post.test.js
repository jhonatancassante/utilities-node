import orchestrator from "tests/orchestrator.js";
import database from "@/infra/database.js";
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

function bulkEndpoint() {
  return collectionEndpoint() + "/bulk";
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

describe("POST /api/v1/admin/real-estate-properties/imports", () => {
  function importsEndpoint() {
    return bulkEndpoint() + "/imports";
  }

  function importEndpoint(id) {
    return importsEndpoint() + "/" + id;
  }

  async function createImportSession(sessionObject, totalRecords, totalChunks) {
    const response = await fetch(importsEndpoint(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: "session_id=" + sessionObject.token,
      },
      body: JSON.stringify({ totalRecords, totalChunks }),
    });
    expect(response.status).toBe(201);
    return response.json();
  }

  async function sendImportChunk(sessionObject, importId, chunkIndex, records) {
    return fetch(importEndpoint(importId) + "/chunks", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: "session_id=" + sessionObject.token,
      },
      body: JSON.stringify({ chunkIndex, records }),
    });
  }

  async function finalizeImportRequest(
    sessionObject,
    importId,
    overwriteExisting = false,
  ) {
    return fetch(importEndpoint(importId) + "/finalize", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: "session_id=" + sessionObject.token,
      },
      body: JSON.stringify({ overwriteExisting }),
    });
  }

  describe("Usuário com permissão", () => {
    test("Recebendo lotes idempotentes e mesclando o cadastro atualizado", async () => {
      const sessionObject = await createSessionWithFeatures([
        "create:real_estate_property",
        "read:real_estate_property",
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
      const records = [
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
      ];
      const importSession = await createImportSession(sessionObject, 2, 2);

      const firstChunk = await sendImportChunk(
        sessionObject,
        importSession.id,
        0,
        [records[0]],
      );
      expect(firstChunk.status).toBe(200);
      expect(await firstChunk.json()).toMatchObject({
        received: true,
        duplicate: false,
      });

      const repeatedChunk = await sendImportChunk(
        sessionObject,
        importSession.id,
        0,
        [records[0]],
      );
      expect(repeatedChunk.status).toBe(200);
      expect(await repeatedChunk.json()).toMatchObject({
        received: true,
        duplicate: true,
      });

      const secondChunk = await sendImportChunk(
        sessionObject,
        importSession.id,
        1,
        [records[1]],
      );
      expect(secondChunk.status).toBe(200);

      const unconfirmed = await finalizeImportRequest(
        sessionObject,
        importSession.id,
      );
      expect(unconfirmed.status).toBe(409);
      expect((await unconfirmed.json()).message).toContain(
        "1 imóvel(is) do arquivo já existe(m) e será(ão) atualizado(s), e 1 será(ão) incluído(s)",
      );
      expect(
        (
          await database.query(
            "SELECT physical_property_id FROM real_estate_properties WHERE annual = false ORDER BY physical_property_id;",
          )
        ).rows,
      ).toEqual([
        { physical_property_id: 52001 },
        { physical_property_id: 52003 },
      ]);

      const finalized = await finalizeImportRequest(
        sessionObject,
        importSession.id,
        true,
      );
      expect(finalized.status).toBe(201);
      expect(await finalized.json()).toEqual({ importedCount: 2 });

      const remaining = await database.query({
        text: "SELECT id, physical_property_id, ideal_fraction, owner_name, promissory_buyer FROM real_estate_properties WHERE annual = false ORDER BY physical_property_id;",
      });
      // 52001 está só no banco e não muda.
      expect(remaining.rows).toMatchObject([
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
      // O cadastro anual não é tocado pela importação do atualizado.
      expect(
        (await realEstateProperty.findOneById(annualRecord.id)).owner_name,
      ).toBe("Proprietário de teste");
    });

    test("Impedindo a finalização quando há lote ausente", async () => {
      const sessionObject = await createSessionWithFeatures([
        "create:real_estate_property",
        "read:real_estate_property",
      ]);
      const importSession = await createImportSession(sessionObject, 2, 2);
      const firstChunk = await sendImportChunk(
        sessionObject,
        importSession.id,
        0,
        [createPropertyInput({ physical_property_id: 52004, annual: false })],
      );
      expect(firstChunk.status).toBe(200);

      const response = await finalizeImportRequest(
        sessionObject,
        importSession.id,
      );
      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({
        message: expect.stringContaining("todos os lotes"),
      });
    });

    test("Solicitando confirmação para conflitos annual=true sem reenviar os lotes", async () => {
      const sessionObject = await createSessionWithFeatures([
        "create:real_estate_property",
        "read:real_estate_property",
      ]);
      const existing = await realEstateProperty.create(
        createPropertyInput({ physical_property_id: 52005, annual: true }),
      );
      const records = [
        createPropertyInput({
          physical_property_id: 52005,
          owner_name: "Proprietário atualizado",
          annual: true,
        }),
      ];
      const importSession = await createImportSession(sessionObject, 1, 1);
      const chunk = await sendImportChunk(
        sessionObject,
        importSession.id,
        0,
        records,
      );
      expect(chunk.status).toBe(200);

      const firstFinalize = await finalizeImportRequest(
        sessionObject,
        importSession.id,
      );
      expect(firstFinalize.status).toBe(409);

      const confirmedFinalize = await finalizeImportRequest(
        sessionObject,
        importSession.id,
        true,
      );
      expect(confirmedFinalize.status).toBe(201);
      expect(await confirmedFinalize.json()).toEqual({ importedCount: 1 });
      const updated = await realEstateProperty.findByPhysicalPropertyIdAndYear(
        52005,
        2026,
        true,
      );
      expect(updated.id).toBe(existing.id);
      expect(updated.owner_name).toBe("Proprietário atualizado");
    });

    describe("Exercício que ainda não existe", () => {
      async function importProperties(records) {
        const sessionObject = await createSessionWithFeatures([
          "create:real_estate_property",
          "read:real_estate_property",
        ]);
        const { id } = await createImportSession(
          sessionObject,
          records.length,
          1,
        );
        await sendImportChunk(sessionObject, id, 0, records);
        return (overwriteExisting) =>
          finalizeImportRequest(sessionObject, id, overwriteExisting);
      }

      async function listProperties(annual) {
        const result = await database.query({
          text: "SELECT year, physical_property_id, owner_name, land_area, ideal_fraction FROM real_estate_properties WHERE annual = $1 AND deleted_at IS NULL ORDER BY year, physical_property_id;",
          values: [annual],
        });
        return result.rows;
      }

      beforeEach(async () => {
        await database.query("DELETE FROM real_estate_properties;");
      });

      test.each([true, false])(
        "Lançando no anual e no atualizado com annual=%s",
        async (annual) => {
          for (const existingAnnual of [true, false]) {
            await realEstateProperty.create(
              createPropertyInput({
                physical_property_id: 53001,
                annual: existingAnnual,
              }),
            );
          }
          const finalize = await importProperties(
            [53002, 53003].map((id) =>
              createPropertyInput({
                year: 2027,
                physical_property_id: id,
                annual,
              }),
            ),
          );

          const unconfirmed = await finalize(false);
          expect(unconfirmed.status).toBe(409);
          expect((await unconfirmed.json()).message).toContain(
            "Os 1 imóvel(is) do cadastro atualizado atual serão substituídos pelos 2 do arquivo",
          );
          expect(await listProperties(false)).toHaveLength(1);

          const finalized = await finalize(true);
          expect(finalized.status).toBe(201);
          expect(await finalized.json()).toEqual({ importedCount: 2 });
          const updated = await listProperties(false);
          expect(updated).toMatchObject([
            { year: 2027, physical_property_id: 53002 },
            { year: 2027, physical_property_id: 53003 },
          ]);
          // O histórico anual continua, e o novo é igual ao atualizado.
          const annualRecords = await listProperties(true);
          expect(annualRecords[0]).toMatchObject({
            year: 2026,
            physical_property_id: 53001,
          });
          expect(annualRecords.slice(1)).toEqual(updated);
        },
      );

      test("Lançando os dois sem confirmação quando o banco está vazio", async () => {
        const finalize = await importProperties([
          createPropertyInput({ physical_property_id: 53004, annual: true }),
        ]);
        expect((await finalize(false)).status).toBe(201);
        expect(await listProperties(true)).toHaveLength(1);
        expect(await listProperties(false)).toHaveLength(1);
      });

      test("Mantendo o atualizado ao lançar um ano antigo no anual", async () => {
        await realEstateProperty.create(
          createPropertyInput({ physical_property_id: 53005, annual: false }),
        );
        const finalize = await importProperties([
          createPropertyInput({
            year: 2020,
            physical_property_id: 53006,
            annual: true,
          }),
        ]);
        expect((await finalize(false)).status).toBe(201);
        expect(await listProperties(true)).toMatchObject([
          { year: 2020, physical_property_id: 53006 },
        ]);
        expect(await listProperties(false)).toMatchObject([
          { year: 2026, physical_property_id: 53005 },
        ]);
      });
    });
  });
});
