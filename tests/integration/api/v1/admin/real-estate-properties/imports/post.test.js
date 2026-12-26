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
    test("Recebendo lotes idempotentes e substituindo annual=false uma única vez", async () => {
      const sessionObject = await createSessionWithFeatures([
        "create:real_estate_property",
        "read:real_estate_property",
      ]);
      await realEstateProperty.create(
        createPropertyInput({ physical_property_id: 52001, annual: false }),
      );
      const annualRecord = await realEstateProperty.create(
        createPropertyInput({ physical_property_id: 52001, annual: true }),
      );
      const records = [
        createPropertyInput({
          physical_property_id: 52002,
          annual: false,
          land_area: 420,
          ideal_fraction: null,
        }),
        createPropertyInput({ physical_property_id: 52003, annual: false }),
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
        "os 1 imóvel(is) atuais serão excluídos e entrarão os 2 do arquivo",
      );
      expect(
        (
          await database.query(
            "SELECT physical_property_id FROM real_estate_properties WHERE annual = false;",
          )
        ).rows,
      ).toEqual([{ physical_property_id: 52001 }]);

      const finalized = await finalizeImportRequest(
        sessionObject,
        importSession.id,
        true,
      );
      expect(finalized.status).toBe(201);
      expect(await finalized.json()).toEqual({ importedCount: 2 });

      const remaining = await database.query({
        text: "SELECT physical_property_id, ideal_fraction FROM real_estate_properties WHERE annual = false ORDER BY physical_property_id;",
      });
      // Sem fração ideal no arquivo, vale a área do terreno.
      expect(remaining.rows[0].ideal_fraction).toBe("420.00");
      // O cadastro anual não é tocado pela substituição do atualizado.
      await expect(
        realEstateProperty.findOneById(annualRecord.id),
      ).resolves.toBeDefined();
      expect(
        remaining.rows.map((record) => record.physical_property_id),
      ).toEqual([52002, 52003]);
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
  });
});
