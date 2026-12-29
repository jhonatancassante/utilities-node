import orchestrator from "@/tests/orchestrator.ts";
import database from "@/infra/database.ts";
import type { CertificateItem } from "@/lib/client/api.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

const BULK_URL = `${orchestrator.API_URL}/certificates/bulk`;

function deleteBulk(sessionToken: string | null, body: unknown) {
  return fetch(BULK_URL, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      ...(sessionToken && { Cookie: `session_id=${sessionToken}` }),
    },
    body: JSON.stringify(body),
  });
}

async function createCertificateRows(quantity: number) {
  const owner = await orchestrator.createUser();
  const ids = [];

  for (let index = 0; index < quantity; index++) {
    const result = await database.query({
      text: `
        INSERT INTO
          certificates (
            protocol_number,
            protocol_year,
            applicant_name,
            purpose,
            physical_property_id,
            physical_registration,
            owner_name,
            promissory_buyer,
            property_street,
            property_number,
            property_neighborhood,
            land_area,
            built_area,
            land_value,
            building_value,
            total_value,
            issuer_name,
            issuer_position,
            user_id
          )
        VALUES
          (
            $1,
            2026,
            'Requerente de teste',
            'Valor venal',
            1,
            '001.001',
            'Proprietário',
            'Compromissário',
            'Rua de Teste',
            1,
            'Centro',
            100,
            50,
            1000,
            1000,
            2000,
            'Emissor',
            'Cargo',
            $2
          )
        RETURNING
          id
      ;`,
      values: [9000 + index, owner.id],
    });
    ids.push(result.rows[0]!.id);
  }

  return ids;
}

describe("DELETE /api/v1/certificates/bulk", () => {
  describe("Usuário anônimo", () => {
    test("Excluindo certidões em lote", async () => {
      const response = await deleteBulk(null, { ids: [] });
      expect(response.status).toBe(403);

      expect(await response.json()).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "delete:certificate".',
        status_code: 403,
      });
    });
  });

  describe("Usuário padrão", () => {
    test("Sem a feature correspondente", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);
      const ids = await createCertificateRows(1);

      const response = await deleteBulk(session.token, { ids });
      expect(response.status).toBe(403);
      expect(await response.json()).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "delete:certificate".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Excluindo certidões em lote", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "delete:certificate",
        "read:certificate",
      ]);
      const ids = await createCertificateRows(2);

      const response = await deleteBulk(session.token, { ids });
      expect(response.status).toBe(200);

      const responseBody = await response.json();
      expect(
        responseBody.map((item: CertificateItem) => item.id).sort(),
      ).toEqual([...ids].sort());
      expect(
        responseBody.every(
          (item: CertificateItem) => item.updated_at > item.created_at,
        ),
      ).toBe(true);
      expect(
        responseBody.every((item: CertificateItem) => !("deleted_at" in item)),
      ).toBe(true);

      const remaining = await database.query({
        text: `
          SELECT
            id
          FROM
            certificates
          WHERE
            id = ANY($1::uuid[])
            AND deleted_at IS NULL
        ;`,
        values: [ids],
      });
      expect(remaining.rowCount).toBe(0);
    });

    test("Sem informar IDs", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "delete:certificate",
      ]);

      const response = await deleteBulk(session.token, { ids: [] });
      expect(response.status).toBe(400);

      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "A exclusão em lote deve conter entre 1 e 500 IDs únicos.",
        action: "Revise a seleção de certidões e tente novamente.",
        status_code: 400,
      });
    });

    test("Com uma certidão inexistente, sem excluir as demais", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "delete:certificate",
      ]);

      const [existingId] = await createCertificateRows(1);

      const response = await deleteBulk(session.token, {
        ids: [existingId, "00000000-0000-4000-8000-000000000000"],
      });
      expect(response.status).toBe(404);

      expect(await response.json()).toEqual({
        name: "NotFoundError",
        message:
          "Uma ou mais certidões selecionadas não foram encontradas ou já foram excluídas.",
        action: "Atualize a listagem e confira os registros selecionados.",
        status_code: 404,
      });

      const remaining = await database.query({
        text: `
          SELECT
            id
          FROM
            certificates
          WHERE
            id = $1
            AND deleted_at IS NULL
        ;`,
        values: [existingId],
      });
      expect(remaining.rowCount).toBe(1);
    });
  });
});
