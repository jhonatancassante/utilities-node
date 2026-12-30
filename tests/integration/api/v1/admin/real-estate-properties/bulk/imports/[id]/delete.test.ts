import orchestrator from "@/tests/orchestrator.ts";
import database from "@/infra/database.ts";
import realEstateProperty from "@/models/real-estate-property.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

async function createImport(user: { id: string }) {
  return realEstateProperty.createImport({
    userId: user.id,
    totalRecords: 1,
    totalChunks: 1,
  });
}

async function countImports(id: string) {
  const result = await database.query({
    text: `
      SELECT
        id
      FROM
        real_estate_property_imports
      WHERE
        id = $1
    ;`,
    values: [id],
  });
  return result.rowCount;
}

describe("DELETE /api/v1/admin/real-estate-properties/bulk/imports/[id]", () => {
  describe("Usuário anônimo", () => {
    test("Cancelando uma importação", async () => {
      const importSession = await createImport(await orchestrator.createUser());

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties/bulk/imports/${importSession.id}`,
        { method: "DELETE" },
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
      expect(await countImports(importSession.id)).toBe(1);
    });
  });

  describe("Usuário privilegiado", () => {
    test("Cancelando uma importação sem a feature de cadastro", async () => {
      const { user, session } = await orchestrator.createUserWithFeatures([
        "delete:real_estate_property",
      ]);
      const importSession = await createImport(user);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties/bulk/imports/${importSession.id}`,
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
          'Verifique se o seu usuário possui a feature "create:real_estate_property".',
        status_code: 403,
      });
      expect(await countImports(importSession.id)).toBe(1);
    });

    test("Cancelando a própria importação e apagando os lotes recebidos", async () => {
      const { user, session } = await orchestrator.createUserWithFeatures([
        "create:real_estate_property",
      ]);
      const importSession = await createImport(user);
      await realEstateProperty.addImportChunk({
        importId: importSession.id,
        userId: user.id,
        chunkIndex: 0,
        records: [{ physical_property_id: 51001 }],
      });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties/bulk/imports/${importSession.id}`,
        {
          method: "DELETE",
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({
        id: importSession.id,
        cancelled: true,
      });

      expect(await countImports(importSession.id)).toBe(0);
      const chunks = await database.query({
        text: `
          SELECT
            chunk_index
          FROM
            real_estate_property_import_chunks
          WHERE
            import_id = $1
        ;`,
        values: [importSession.id],
      });
      expect(chunks.rowCount).toBe(0);
    });

    test("Cancelando a importação de outra conta", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:real_estate_property",
      ]);
      const importSession = await createImport(await orchestrator.createUser());

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties/bulk/imports/${importSession.id}`,
        {
          method: "DELETE",
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(404);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "NotFoundError",
        message: "A sessão de importação não foi encontrada.",
        action: "Atualize a página e tente novamente.",
        status_code: 404,
      });
      expect(await countImports(importSession.id)).toBe(1);
    });

    test("Com ID malformado", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:real_estate_property",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties/bulk/imports/id-que-nao-e-uuid`,
        {
          method: "DELETE",
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(404);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "NotFoundError",
        message: "A sessão de importação não foi encontrada ou expirou.",
        action: "Inicie uma nova importação do arquivo.",
        status_code: 404,
      });
    });
  });
});
