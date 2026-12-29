import database from "@/infra/database.ts";
import {
  SUPPORTED_EXTENSIONS,
  getMonthlyQuotaBytes,
} from "@/configs/markitdown.ts";
import orchestrator from "@/tests/orchestrator.ts";

const MEGABYTE = 1024 * 1024;
const FEATURE = "create:markdown_conversion";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

beforeEach(async () => {
  await database.query(`
    DELETE FROM
      markitdown_monthly_usage
  ;`);
});

// O servidor (`next dev`) pode assinar com outro segredo que o do processo do
// Jest (.env.development x .env.test); a assinatura é coberta pelos testes
// unitários, então aqui só se lê o conteúdo do tíquete.
function readTicketPayload(ticket: string) {
  const [encodedPayload] = ticket.split(".");
  return JSON.parse(Buffer.from(encodedPayload!, "base64url").toString());
}

const url = () => `${orchestrator.API_URL}/markitdown/tickets`;

function post(session: { token: string } | null, body?: unknown) {
  return fetch(url(), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(session ? { Cookie: `session_id=${session.token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

async function setUsedBytes(bytes: number) {
  await database.query({
    text: `
      INSERT INTO
        markitdown_monthly_usage (month, bytes_used, files_count)
      VALUES
        (
          date_trunc('month', now() AT TIME ZONE 'America/Sao_Paulo')::date,
          $1,
          1
        )
      ON CONFLICT (month) DO UPDATE
      SET
        bytes_used = $1
    ;`,
    values: [bytes],
  });
}

describe("POST /api/v1/markitdown/tickets", () => {
  describe("Usuário anônimo", () => {
    test("Pedindo um tíquete de envio", async () => {
      const response = await post(null, { filename: "a.pdf", size: 10 });

      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action: `Verifique se o seu usuário possui a feature "${FEATURE}".`,
        status_code: 403,
      });
    });
  });

  describe("Usuário padrão", () => {
    test("Sem a feature do conversor", async () => {
      const createdUser = await orchestrator.createUser();
      await orchestrator.activateUser(createdUser);
      const sessionObject = await orchestrator.createSession(createdUser);

      const response = await post(sessionObject, {
        filename: "a.pdf",
        size: 10,
      });

      expect(response.status).toBe(403);

      expect(await response.json()).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "create:markdown_conversion".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Com um pedido válido", async () => {
      const { user, session } = await orchestrator.createUserWithFeatures([
        FEATURE,
      ]);

      const response = await post(session, {
        filename: "Relatório.PDF",
        size: 5 * MEGABYTE,
      });

      expect(response.status).toBe(201);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        ticket: expect.any(String),
        expires_at: expect.any(String),
        max_bytes: 5 * MEGABYTE,
        quota: expect.objectContaining({
          used_bytes: 5 * MEGABYTE,
          files_count: 1,
          is_available: true,
        }),
      });

      const payload = readTicketPayload(responseBody.ticket);

      expect(payload).toEqual(
        expect.objectContaining({
          sub: user.id,
          max: 5 * MEGABYTE,
          ext: ".pdf",
        }),
      );
      expect(new Date(responseBody.expires_at).getTime()).toBeGreaterThan(
        Date.now(),
      );
    });

    test("Com exatamente 100 MB", async () => {
      const { session } = await orchestrator.createUserWithFeatures([FEATURE]);

      const response = await post(session, {
        filename: "grande.xlsx",
        size: 100 * MEGABYTE,
      });

      expect(response.status).toBe(201);
    });

    test("Com mais de 100 MB", async () => {
      const { session } = await orchestrator.createUserWithFeatures([FEATURE]);

      const response = await post(session, {
        filename: "grande.xlsx",
        size: 100 * MEGABYTE + 1,
      });

      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "O arquivo excede o limite de 100 MB por conversão.",
        action: "Envie um arquivo menor.",
        status_code: 400,
      });

      const quota = await database.query(
        `
          SELECT
            count(*)
          FROM
            markitdown_monthly_usage
        ;`,
      );

      expect(quota.rows[0]!.count).toBe("0");
    });

    test("Com extensão não suportada", async () => {
      const { session } = await orchestrator.createUserWithFeatures([FEATURE]);

      const response = await post(session, { filename: "foto.png", size: 10 });

      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "Este tipo de arquivo não é suportado pelo conversor.",
        action: `Envie um arquivo com uma destas extensões: ${SUPPORTED_EXTENSIONS.join(", ")}.`,
        status_code: 400,
      });
    });

    test("Com arquivo sem extensão", async () => {
      const { session } = await orchestrator.createUserWithFeatures([FEATURE]);

      const response = await post(session, { filename: "arquivo", size: 10 });

      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody.message).toBe(
        "Este tipo de arquivo não é suportado pelo conversor.",
      );
    });

    test.each([0, 1.5, "10"])("Com o tamanho inválido %p", async (size) => {
      const { session } = await orchestrator.createUserWithFeatures([FEATURE]);

      const response = await post(session, { filename: "a.pdf", size });

      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "O tamanho do arquivo informado não é válido.",
        action:
          "Envie em `size` o tamanho do arquivo em bytes (maior que zero).",
        status_code: 400,
      });
    });

    test("Sem corpo na requisição", async () => {
      const { session } = await orchestrator.createUserWithFeatures([FEATURE]);

      const response = await post(session, undefined);

      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "O nome do arquivo informado não é válido.",
        action:
          "Envie o nome do arquivo em `filename`, com até 255 caracteres.",
        status_code: 400,
      });
    });

    test("Somando a cota de vários envios", async () => {
      const { session } = await orchestrator.createUserWithFeatures([FEATURE]);

      await post(session, { filename: "a.pdf", size: 10 * MEGABYTE });
      const response = await post(session, {
        filename: "b.docx",
        size: 20 * MEGABYTE,
      });
      const responseBody = await response.json();

      expect(responseBody.quota).toEqual(
        expect.objectContaining({
          used_bytes: 30 * MEGABYTE,
          files_count: 2,
        }),
      );
    });

    test("Com o arquivo maior que a cota restante", async () => {
      const { session } = await orchestrator.createUserWithFeatures([FEATURE]);
      await setUsedBytes(getMonthlyQuotaBytes() - 5 * MEGABYTE);

      const response = await post(session, {
        filename: "a.pdf",
        size: 10 * MEGABYTE,
      });

      expect(response.status).toBe(429);
      expect(Number(response.headers.get("Retry-After"))).toBeGreaterThan(0);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "QuotaExceededError",
        message:
          "O arquivo (10,0 MB) é maior que a cota restante do mês (5,0 MB).",
        action: "Envie um arquivo menor ou aguarde a renovação da cota.",
        status_code: 429,
      });
    });

    test("Com a cota mensal esgotada", async () => {
      const { session } = await orchestrator.createUserWithFeatures([FEATURE]);
      await setUsedBytes(getMonthlyQuotaBytes());

      const response = await post(session, { filename: "a.pdf", size: 1 });

      expect(response.status).toBe(429);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "QuotaExceededError",
        message: "A cota mensal do conversor foi atingida.",
        action: expect.stringMatching(
          /^O conversor volta a funcionar em \d{2}\/\d{2}\/\d{4}, quando a cota é renovada\.$/,
        ),
        status_code: 429,
      });
    });

    test("Depois da renovação mensal da cota", async () => {
      const { session } = await orchestrator.createUserWithFeatures([FEATURE]);
      await setUsedBytes(getMonthlyQuotaBytes());
      await database.query(
        `
          UPDATE
            markitdown_monthly_usage
          SET
            month = month - interval '1 month'
        ;`,
      );

      const response = await post(session, {
        filename: "a.pdf",
        size: 50 * MEGABYTE,
      });

      expect(response.status).toBe(201);

      const responseBody = await response.json();

      expect(responseBody.quota.used_bytes).toBe(50 * MEGABYTE);
    });

    test("Com pedidos simultâneos para a última parte da cota", async () => {
      const { session } = await orchestrator.createUserWithFeatures([FEATURE]);
      await setUsedBytes(getMonthlyQuotaBytes() - 100 * MEGABYTE);

      const responses = await Promise.all(
        Array.from({ length: 4 }, () =>
          post(session, { filename: "a.pdf", size: 60 * MEGABYTE }),
        ),
      );
      const statuses = responses.map((response) => response.status).sort();

      expect(statuses).toEqual([201, 429, 429, 429]);
    });
  });
});
