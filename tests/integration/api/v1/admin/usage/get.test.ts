import orchestrator from "@/tests/orchestrator.ts";
import database from "@/infra/database.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
  await orchestrator.createPocketCatalog();
});

beforeEach(async () => {
  await database.query(
    "TRUNCATE usage_daily_counts, character_daily_counts, certificates, user_pocket_cards;",
  );
});

// Os dias do sistema seguem o fuso de São Paulo, não o do banco (UTC).
const TODAY = "(now() AT TIME ZONE 'America/Sao_Paulo')::date";

async function getUsage(query: string, session: { token: string }) {
  return fetch(`${orchestrator.API_URL}/admin/usage${query}`, {
    headers: { Cookie: `session_id=${session.token}` },
  });
}

async function createUsage() {
  await database.query(`
    INSERT INTO
      usage_daily_counts (day, kind, slug, total)
    VALUES
      (${TODAY}, 'tool', 'qr-code', 7),
      (${TODAY}, 'tool', 'pdf-merger', 3),
      (${TODAY} - 1, 'tool', 'qr-code', 2),
      (${TODAY} - 10, 'entertainment', 'mtg-adventure-creator', 4),
      (${TODAY} - 60, 'tool', 'qr-code', 50)
  ;`);
}

async function createCertificate(
  userId: string,
  protocolNumber: number,
  createdAt = "now()",
) {
  await database.query({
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
          user_id,
          created_at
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
          $2,
          ${createdAt}
        )
    ;`,
    values: [protocolNumber, userId],
  });
}

function sumTotals(rows: { total: number }[]) {
  return rows.reduce((sum, row) => sum + row.total, 0);
}

describe("GET /api/v1/admin/usage", () => {
  describe("Usuário anônimo", () => {
    test("Consultando o uso do site", async () => {
      const response = await fetch(`${orchestrator.API_URL}/admin/usage`);
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action: 'Verifique se o seu usuário possui a feature "read:usage".',
        status_code: 403,
      });
    });

    test("Com método não permitido", async () => {
      const response = await fetch(`${orchestrator.API_URL}/admin/usage`, {
        method: "POST",
      });
      expect(response.status).toBe(405);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "MethodNotAllowedError",
        message: "Método não permitido para esse endpoint.",
        action: "Verifique se o método HTTP é válido para este endpoint.",
        status_code: 405,
      });
      expect(response.headers.get("Allow")).toBe("GET");
    });
  });

  describe("Usuário padrão", () => {
    test("Consultando o uso do site", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);

      const response = await getUsage("", session);
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action: 'Verifique se o seu usuário possui a feature "read:usage".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Sem nenhum uso, com todos os itens zerados e os 30 dias padrão", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:usage",
      ]);

      const response = await getUsage("", session);
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      const emptyMonths = Array.from({ length: 12 }, () => ({
        month: expect.stringMatching(/^\d{4}-\d{2}$/),
        total: 0,
      }));

      expect(responseBody).toEqual({
        period_days: 30,
        kind: null,
        slug: null,
        total: 0,
        by_item: responseBody.by_item,
        by_day: responseBody.by_day,
        usage_by_month: emptyMonths,
        certificates: {
          current_month: 0,
          period_total: 0,
          by_month: emptyMonths,
        },
        users: responseBody.users,
        pocket: { cards_total: 0, users_total: 0 },
        characters: {
          current_month: 0,
          period_total: 0,
          by_month: emptyMonths,
        },
      });
      expect(responseBody.by_day).toHaveLength(30);
      expect(sumTotals(responseBody.by_day)).toBe(0);
      expect(responseBody.by_day[0].day > responseBody.by_day[29].day).toBe(
        true,
      );
      expect(sumTotals(responseBody.by_item)).toBe(0);
      expect(responseBody.by_item).toContainEqual({
        kind: "tool",
        slug: "qr-code",
        total: 0,
      });
      expect(responseBody.by_item).toContainEqual({
        kind: "entertainment",
        slug: "pokemon-pocket",
        total: 0,
      });
    });

    test("Somando os acessos por ferramenta, por dia e por mês", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:usage",
      ]);
      await createUsage();

      const response = await getUsage("", session);
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody.total).toBe(16);
      expect(responseBody.by_item.slice(0, 3)).toEqual([
        { kind: "tool", slug: "qr-code", total: 9 },
        { kind: "entertainment", slug: "mtg-adventure-creator", total: 4 },
        { kind: "tool", slug: "pdf-merger", total: 3 },
      ]);
      expect(responseBody.by_day[0].total).toBe(10);
      expect(responseBody.by_day[1].total).toBe(2);
      expect(responseBody.by_day[10].total).toBe(4);
      expect(responseBody.usage_by_month).toHaveLength(12);
      expect(sumTotals(responseBody.usage_by_month)).toBe(66);
    });

    test("Somando certidões, usuários e cartas do Pocket", async () => {
      const { user, session } = await orchestrator.createUserWithFeatures([
        "read:usage",
      ]);
      const currentMonth =
        "date_trunc('month', now() AT TIME ZONE 'America/Sao_Paulo') AT TIME ZONE 'America/Sao_Paulo'";
      await createCertificate(user.id, 1);
      await createCertificate(user.id, 2);
      await createCertificate(
        user.id,
        3,
        `${currentMonth} - interval '2 months' + interval '12 hours'`,
      );
      await createCertificate(
        user.id,
        4,
        `${currentMonth} - interval '18 months'`,
      );
      await createCertificate(user.id, 5);
      await database.query(`
        UPDATE
          certificates
        SET
          deleted_at = now()
        WHERE
          protocol_number = 5
      ;`);
      await database.query({
        text: `
          INSERT INTO
            user_pocket_cards (user_id, card_id)
          VALUES
            ($1, 'T1-001'),
            ($1, 'T1-002')
        ;`,
        values: [user.id],
      });
      await database.query({
        text: `
          UPDATE
            users
          SET
            created_at = now() - interval '40 days'
          WHERE
            id = $1
        ;`,
        values: [(await orchestrator.createUser()).id],
      });
      const users = await database.query(`
        SELECT
          COUNT(*)::int AS total
        FROM
          users
        WHERE
          deleted_at IS NULL
      ;`);
      const usersTotal = users.rows[0]!.total;

      const response = await getUsage("", session);
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody.certificates).toMatchObject({
        current_month: 2,
        period_total: 2,
      });
      expect(responseBody.certificates.by_month).toHaveLength(12);
      expect(responseBody.certificates.by_month[9].total).toBe(1);
      expect(responseBody.certificates.by_month[11].total).toBe(2);
      expect(sumTotals(responseBody.certificates.by_month)).toBe(3);
      expect(responseBody.users).toEqual({
        total: usersTotal,
        new_in_period: usersTotal - 1,
      });
      expect(responseBody.pocket).toEqual({ cards_total: 2, users_total: 1 });
    });

    test("Somando as fichas de personagem criadas no período e por mês", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:usage",
      ]);
      await database.query(`
        INSERT INTO
          character_daily_counts (day, total)
        VALUES
          (${TODAY}, 3),
          (date_trunc('month', ${TODAY}) - interval '2 months', 5),
          (date_trunc('month', ${TODAY}) - interval '2 years', 9)
      ;`);

      const response = await getUsage("", session);
      expect(response.status).toBe(200);

      const { characters } = await response.json();

      expect(characters).toMatchObject({ current_month: 3, period_total: 3 });
      expect(characters.by_month).toHaveLength(12);
      expect(characters.by_month[9].total).toBe(5);
      expect(characters.by_month[11].total).toBe(3);

      const yearResponse = await getUsage("?days=365", session);
      expect((await yearResponse.json()).characters.period_total).toBe(8);
    });

    test("Filtrando por período", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:usage",
      ]);
      await createUsage();

      const response = await getUsage("?days=7", session);
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toMatchObject({ period_days: 7, total: 12 });
      expect(responseBody.by_day).toHaveLength(7);
    });

    test("Filtrando os dias e os meses por ferramenta", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:usage",
      ]);
      await createUsage();

      const response = await getUsage(
        "?days=30&kind=tool&slug=qr-code",
        session,
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toMatchObject({
        kind: "tool",
        slug: "qr-code",
        total: 9,
      });
      expect(sumTotals(responseBody.usage_by_month)).toBe(59);
      // A lista por ferramenta continua completa.
      expect(responseBody.by_item).toContainEqual({
        kind: "tool",
        slug: "pdf-merger",
        total: 3,
      });
    });

    test.each(["0", "366", "abc", "1.5"])(
      "Com o período inválido %s",
      async (days) => {
        const { session } = await orchestrator.createUserWithFeatures([
          "read:usage",
        ]);

        const response = await getUsage(`?days=${days}`, session);
        expect(response.status).toBe(400);

        const responseBody = await response.json();

        expect(responseBody).toEqual({
          name: "ValidationError",
          message: "O período informado não é válido.",
          action: "Informe `days` com um número inteiro de 1 a 365.",
          status_code: 400,
        });
      },
    );

    test.each([
      ["inexistente", "?kind=tool&slug=nao-existe"],
      ["sem o slug", "?kind=tool"],
    ])("Com uma ferramenta %s", async (situation, query) => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:usage",
      ]);

      const response = await getUsage(query, session);
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "A ferramenta ou aplicação informada não é válida.",
        action:
          'Envie `kind` ("tool" ou "entertainment") e o `slug` de uma ferramenta ou aplicação existente.',
        status_code: 400,
      });
    });

    test("Sem expor dados pessoais", async () => {
      const { user, session } = await orchestrator.createUserWithFeatures([
        "read:usage",
      ]);
      await createCertificate(user.id, 1);

      const response = await getUsage("", session);
      expect(response.status).toBe(200);

      const responseText = await response.text();

      expect(responseText).not.toMatch(
        /email|username|user_id|password|Requerente/i,
      );
      expect(responseText).not.toContain(user.id);
    });
  });
});
