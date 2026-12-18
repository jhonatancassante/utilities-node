import orchestrator from "tests/orchestrator.js";
import database from "@/infra/database.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

// Os dias do sistema seguem o fuso de São Paulo, não o do banco (UTC).
const TODAY = "(now() AT TIME ZONE 'America/Sao_Paulo')::date";

async function getUsage(query = "", sessionToken = null) {
  return await fetch(`${orchestrator.API_URL}/admin/usage${query}`, {
    headers: sessionToken ? { Cookie: `session_id=${sessionToken}` } : {},
  });
}

async function createSessionWithFeatures(features) {
  const { session } = await orchestrator.createUserWithFeatures(features);
  return session.token;
}

async function createCertificate(userId, protocolNumber, createdAt = "now()") {
  await database.query({
    text: `
      INSERT INTO certificates (
        protocol_number, protocol_year, applicant_name, purpose,
        physical_property_id, physical_registration, owner_name, promissory_buyer,
        property_street, property_number, property_neighborhood,
        land_area, built_area, land_value, building_value, total_value,
        issuer_name, issuer_position, user_id, created_at
      )
      VALUES (
        $1, 2026, 'Requerente de teste', 'Valor venal',
        1, '001.001', 'Proprietário', 'Compromissário', 'Rua de Teste', 1, 'Centro',
        100, 50, 1000, 1000, 2000, 'Emissor', 'Cargo', $2, ${createdAt}
      )
    ;`,
    values: [protocolNumber, userId],
  });
}

describe("GET /api/v1/admin/usage", () => {
  describe("Usuário anônimo", () => {
    test("Consultando o uso do site", async () => {
      const response = await getUsage();
      expect(response.status).toBe(403);

      expect(await response.json()).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action: 'Verifique se o seu usuário possui a feature "read:usage".',
        status_code: 403,
      });
    });
  });

  describe("Usuário padrão", () => {
    test("Consultando o uso do site sem a feature", async () => {
      const token = await createSessionWithFeatures([]);

      const response = await getUsage("", token);
      expect(response.status).toBe(403);
    });
  });

  describe("Usuário com a feature read:usage", () => {
    test("Sem nenhum uso, lista todos os itens com zero e os 30 dias", async () => {
      const token = await createSessionWithFeatures(["read:usage"]);

      const response = await getUsage("", token);
      expect(response.status).toBe(200);

      const body = await response.json();
      expect(body.period_days).toBe(30);
      expect(body.kind).toBeNull();
      expect(body.slug).toBeNull();
      expect(body.total).toBe(0);
      expect(body.by_day).toHaveLength(30);
      expect(body.by_day.every((row) => row.total === 0)).toBe(true);
      expect(body.by_day[0].day > body.by_day[29].day).toBe(true);
      expect(body.by_item.every((item) => item.total === 0)).toBe(true);
      expect(body.by_item).toContainEqual({
        kind: "tool",
        slug: "qr-code",
        total: 0,
      });
      expect(body.by_item).toContainEqual({
        kind: "entertainment",
        slug: "pokemon-pocket",
        total: 0,
      });
    });

    test("Somando os acessos por ferramenta e por dia", async () => {
      const token = await createSessionWithFeatures(["read:usage"]);
      await database.query(`
        INSERT INTO usage_daily_counts (day, kind, slug, total) VALUES
          (${TODAY}, 'tool', 'qr-code', 7),
          (${TODAY}, 'tool', 'pdf-merger', 3),
          (${TODAY} - 1, 'tool', 'qr-code', 2),
          (${TODAY} - 10, 'entertainment', 'mtg-adventure-creator', 4),
          (${TODAY} - 60, 'tool', 'qr-code', 50)
      `);

      const body = await (await getUsage("", token)).json();

      expect(body.total).toBe(16);
      expect(body.by_item.slice(0, 3)).toEqual([
        { kind: "tool", slug: "qr-code", total: 9 },
        { kind: "entertainment", slug: "mtg-adventure-creator", total: 4 },
        { kind: "tool", slug: "pdf-merger", total: 3 },
      ]);
      expect(body.by_day[0].total).toBe(10);
      expect(body.by_day[1].total).toBe(2);
      expect(body.by_day[10].total).toBe(4);
    });

    test("Inclui certidões, usuários e cartas do Pocket, como na página inicial", async () => {
      const { user, session } = await orchestrator.createUserWithFeatures([
        "read:usage",
      ]);
      await createCertificate(user.id, 1);
      await createCertificate(user.id, 2);
      await createCertificate(
        user.id,
        3,
        "date_trunc('month', now()) - interval '2 months' + interval '12 hours'",
      );
      await createCertificate(
        user.id,
        4,
        "date_trunc('month', now()) - interval '18 months'",
      );
      await createCertificate(user.id, 5);
      await database.query({
        text: "UPDATE certificates SET deleted_at = now() WHERE protocol_number = 5;",
      });
      await database.query({
        text: "INSERT INTO user_pocket_cards (user_id, card_id) VALUES ($1, 'a1-001'), ($1, 'a1-002');",
        values: [user.id],
      });
      const usersTotal = (
        await database.query(
          "SELECT COUNT(*)::int AS total FROM users WHERE deleted_at IS NULL;",
        )
      ).rows[0].total;

      const body = await (await getUsage("", session.token)).json();

      expect(body.certificates.current_month).toBe(2);
      expect(body.certificates.period_total).toBe(2);
      expect(body.certificates.by_month).toHaveLength(12);
      expect(body.certificates.by_month[9].total).toBe(1);
      expect(body.certificates.by_month[11].total).toBe(2);
      expect(body.users).toEqual({
        total: usersTotal,
        new_in_period: usersTotal,
      });
      expect(body.pocket).toEqual({ cards_total: 2, users_total: 1 });
      expect(body.usage_by_month).toHaveLength(12);
      expect(
        body.usage_by_month.reduce((sum, month) => sum + month.total, 0),
      ).toBe(66);
    });

    test("Inclui as fichas de personagem criadas no período e por mês", async () => {
      const token = await createSessionWithFeatures(["read:usage"]);
      await database.query(`
        INSERT INTO character_daily_counts (day, total) VALUES
          (current_date, 3),
          (date_trunc('month', current_date) - interval '2 months', 5),
          (date_trunc('month', current_date) - interval '2 years', 9)
        ON CONFLICT (day) DO UPDATE SET total = EXCLUDED.total
      `);

      const body = await (await getUsage("", token)).json();

      expect(body.characters.current_month).toBe(3);
      expect(body.characters.period_total).toBe(3);
      expect(body.characters.by_month).toHaveLength(12);
      expect(body.characters.by_month[9].total).toBe(5);
      expect(body.characters.by_month[11].total).toBe(3);

      const wider = await (await getUsage("?days=365", token)).json();

      expect(wider.characters.period_total).toBe(8);
    });

    test("Os acessos por mês respeitam o filtro de ferramenta", async () => {
      const token = await createSessionWithFeatures(["read:usage"]);

      const body = await (
        await getUsage("?kind=tool&slug=pdf-merger", token)
      ).json();

      expect(
        body.usage_by_month.reduce((sum, month) => sum + month.total, 0),
      ).toBe(3);
    });

    test("Filtrando por período", async () => {
      const token = await createSessionWithFeatures(["read:usage"]);

      const body = await (await getUsage("?days=7", token)).json();

      expect(body.period_days).toBe(7);
      expect(body.by_day).toHaveLength(7);
      expect(body.total).toBe(12);
    });

    test("Filtrando por ferramenta", async () => {
      const token = await createSessionWithFeatures(["read:usage"]);

      const body = await (
        await getUsage("?days=90&kind=tool&slug=qr-code", token)
      ).json();

      expect(body.kind).toBe("tool");
      expect(body.slug).toBe("qr-code");
      expect(body.total).toBe(59);
      expect(body.by_day).toHaveLength(90);
      expect(
        body.by_item.find((item) => item.slug === "pdf-merger").total,
      ).toBe(3);
    });

    test("Com um período inválido", async () => {
      const token = await createSessionWithFeatures(["read:usage"]);

      for (const days of ["0", "366", "abc", "1.5"]) {
        const response = await getUsage(`?days=${days}`, token);
        expect(response.status).toBe(400);
        expect(await response.json()).toEqual({
          name: "ValidationError",
          message: "O período informado não é válido.",
          action: "Informe `days` com um número inteiro de 1 a 365.",
          status_code: 400,
        });
      }
    });

    test("Com uma ferramenta inválida ou incompleta", async () => {
      const token = await createSessionWithFeatures(["read:usage"]);

      const invalid = await getUsage("?kind=tool&slug=nao-existe", token);
      const incomplete = await getUsage("?kind=tool", token);

      expect(invalid.status).toBe(400);
      expect(incomplete.status).toBe(400);
    });

    test("Nunca expõe dados pessoais", async () => {
      const token = await createSessionWithFeatures(["read:usage"]);

      const serialized = JSON.stringify(
        await (await getUsage("", token)).json(),
      );

      expect(serialized).not.toMatch(/email|username|user_id|password/i);
    });
  });

  describe("Métodos não permitidos", () => {
    test("POST não é aceito", async () => {
      const response = await fetch(`${orchestrator.API_URL}/admin/usage`, {
        method: "POST",
      });

      expect(response.status).toBe(405);
      expect(response.headers.get("Allow")).toBe("GET");
    });
  });
});
