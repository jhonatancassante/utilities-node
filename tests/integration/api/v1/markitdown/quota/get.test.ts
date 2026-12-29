import database from "@/infra/database.ts";
import {
  MAX_FILE_BYTES,
  SUPPORTED_EXTENSIONS,
  getMonthlyQuotaBytes,
} from "@/configs/markitdown.ts";
import orchestrator from "@/tests/orchestrator.ts";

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

const url = () => `${orchestrator.API_URL}/markitdown/quota`;

function get(session: { token: string } | null) {
  return fetch(url(), {
    headers: session ? { Cookie: `session_id=${session.token}` } : {},
  });
}

describe("GET /api/v1/markitdown/quota", () => {
  describe("Usuário anônimo", () => {
    test("Consultando a cota", async () => {
      const response = await get(null);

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

      const response = await get(sessionObject);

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
    test("Sem nenhum envio no mês", async () => {
      const { session } = await orchestrator.createUserWithFeatures([FEATURE]);

      const response = await get(session);

      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        month: expect.stringMatching(/^\d{4}-\d{2}$/),
        limit_bytes: getMonthlyQuotaBytes(),
        used_bytes: 0,
        remaining_bytes: getMonthlyQuotaBytes(),
        files_count: 0,
        max_file_bytes: MAX_FILE_BYTES,
        available_file_bytes: MAX_FILE_BYTES,
        is_available: true,
        resets_at: expect.any(String),
        extensions: [...SUPPORTED_EXTENSIONS],
      });
    });

    test("Com a renovação marcada para o dia 1º do mês seguinte", async () => {
      const { session } = await orchestrator.createUserWithFeatures([FEATURE]);

      const response = await get(session);
      const responseBody = await response.json();
      const resetsAt = new Date(responseBody.resets_at);

      expect(resetsAt.getTime()).toBeGreaterThan(Date.now());

      const parts = new Intl.DateTimeFormat("pt-BR", {
        timeZone: "America/Sao_Paulo",
        day: "numeric",
        hour: "numeric",
        minute: "numeric",
      }).formatToParts(resetsAt);
      const part = (type: string) =>
        parts.find((item) => item.type === type)!.value;

      expect(part("day")).toBe("1");
      expect(Number(part("hour")) % 24).toBe(0);
      expect(part("minute")).toBe("00");
    });

    test("Com a cota quase esgotada", async () => {
      const { session } = await orchestrator.createUserWithFeatures([FEATURE]);
      const limit = getMonthlyQuotaBytes();

      await database.query({
        text: `
          INSERT INTO
            markitdown_monthly_usage (month, bytes_used, files_count)
          VALUES
            (
              date_trunc('month', now() AT TIME ZONE 'America/Sao_Paulo')::date,
              $1,
              3
            )
        ;`,
        values: [limit - 1000],
      });

      const response = await get(session);
      const responseBody = await response.json();

      expect(responseBody).toEqual(
        expect.objectContaining({
          used_bytes: limit - 1000,
          remaining_bytes: 1000,
          available_file_bytes: 1000,
          files_count: 3,
          is_available: true,
        }),
      );
    });

    test("Com a cota esgotada", async () => {
      const { session } = await orchestrator.createUserWithFeatures([FEATURE]);

      await database.query({
        text: `
          INSERT INTO
            markitdown_monthly_usage (month, bytes_used, files_count)
          VALUES
            (
              date_trunc('month', now() AT TIME ZONE 'America/Sao_Paulo')::date,
              $1,
              8
            )
        ;`,
        values: [getMonthlyQuotaBytes()],
      });

      const response = await get(session);
      const responseBody = await response.json();

      expect(responseBody).toEqual(
        expect.objectContaining({
          remaining_bytes: 0,
          available_file_bytes: 0,
          is_available: false,
        }),
      );
    });
  });
});
