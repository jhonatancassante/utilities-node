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
    totalRecords: 2,
    totalChunks: 2,
  });
}

async function sendChunk(
  importId: string,
  session: { token: string },
  body: unknown,
) {
  return fetch(
    `${orchestrator.API_URL}/admin/real-estate-properties/bulk/imports/${importId}/chunks`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: `session_id=${session.token}`,
      },
      body: JSON.stringify(body),
    },
  );
}

describe("POST /api/v1/admin/real-estate-properties/bulk/imports/[id]/chunks", () => {
  const records = [
    { physical_property_id: 52001, owner_name: "Proprietário de teste" },
  ];

  describe("Usuário anônimo", () => {
    test("Enviando um lote", async () => {
      const importSession = await createImport(await orchestrator.createUser());

      const response = await fetch(
        `${orchestrator.API_URL}/admin/real-estate-properties/bulk/imports/${importSession.id}/chunks`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chunkIndex: 0, records }),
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
    });
  });

  describe("Usuário privilegiado", () => {
    test("Enviando um lote com apenas a feature de leitura", async () => {
      const { user, session } = await orchestrator.createUserWithFeatures([
        "read:real_estate_property",
      ]);
      const importSession = await createImport(user);

      const response = await sendChunk(importSession.id, session, {
        chunkIndex: 0,
        records,
      });
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "create:real_estate_property".',
        status_code: 403,
      });
    });

    test("Reenviando o mesmo lote, que é gravado uma única vez", async () => {
      const { user, session } = await orchestrator.createUserWithFeatures([
        "create:real_estate_property",
      ]);
      const importSession = await createImport(user);

      const firstResponse = await sendChunk(importSession.id, session, {
        chunkIndex: 0,
        records,
      });
      expect(firstResponse.status).toBe(200);
      expect(await firstResponse.json()).toEqual({
        received: true,
        duplicate: false,
      });

      const repeatedResponse = await sendChunk(importSession.id, session, {
        chunkIndex: 0,
        records,
      });
      expect(repeatedResponse.status).toBe(200);
      expect(await repeatedResponse.json()).toEqual({
        received: true,
        duplicate: true,
      });

      const chunks = await database.query({
        text: `
          SELECT
            chunk_index,
            records,
            record_count
          FROM
            real_estate_property_import_chunks
          WHERE
            import_id = $1
        ;`,
        values: [importSession.id],
      });
      expect(chunks.rows).toEqual([
        { chunk_index: 0, records, record_count: 1 },
      ]);
    });

    test("Reenviando um lote com conteúdo diferente", async () => {
      const { user, session } = await orchestrator.createUserWithFeatures([
        "create:real_estate_property",
      ]);
      const importSession = await createImport(user);
      await sendChunk(importSession.id, session, { chunkIndex: 0, records });

      const response = await sendChunk(importSession.id, session, {
        chunkIndex: 0,
        records: [{ ...records[0], owner_name: "Outro proprietário" }],
      });
      expect(response.status).toBe(409);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ConflictError",
        message: "O lote já foi recebido com conteúdo diferente.",
        action: "Não altere os dados de uma importação em andamento.",
        status_code: 409,
      });
    });

    test("Com o índice do lote fora da sequência", async () => {
      const { user, session } = await orchestrator.createUserWithFeatures([
        "create:real_estate_property",
      ]);
      const importSession = await createImport(user);

      const response = await sendChunk(importSession.id, session, {
        chunkIndex: 2,
        records,
      });
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "O número do lote está fora da sequência esperada.",
        action: "Reenvie o lote usando o índice informado pela importação.",
        status_code: 400,
      });
    });

    test.each([
      ["sem registros", { chunkIndex: 0, records: [] }],
      ["com índice negativo", { chunkIndex: -1, records }],
      [
        "acima de 1 MB",
        { chunkIndex: 0, records: [{ owner_name: "A".repeat(1024 * 1024) }] },
      ],
    ])("Enviando um lote %s", async (situation, body) => {
      const { user, session } = await orchestrator.createUserWithFeatures([
        "create:real_estate_property",
      ]);
      const importSession = await createImport(user);

      const response = await sendChunk(importSession.id, session, body);
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "O lote enviado é inválido ou excede o tamanho permitido.",
        action: "Divida os registros em lotes menores e tente novamente.",
        status_code: 400,
      });
    });

    test("Enviando um lote para a importação de outra conta", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:real_estate_property",
      ]);
      const importSession = await createImport(await orchestrator.createUser());

      const response = await sendChunk(importSession.id, session, {
        chunkIndex: 0,
        records,
      });
      expect(response.status).toBe(404);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "NotFoundError",
        message: "A sessão de importação não foi encontrada ou expirou.",
        action: "Inicie uma nova importação do arquivo.",
        status_code: 404,
      });
    });

    test("Enviando um lote para uma importação vencida", async () => {
      const { user, session } = await orchestrator.createUserWithFeatures([
        "create:real_estate_property",
      ]);
      const importSession = await createImport(user);
      await database.query({
        text: `
          UPDATE
            real_estate_property_imports
          SET
            expires_at = now() - interval '1 minute'
          WHERE
            id = $1
        ;`,
        values: [importSession.id],
      });

      const response = await sendChunk(importSession.id, session, {
        chunkIndex: 0,
        records,
      });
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
