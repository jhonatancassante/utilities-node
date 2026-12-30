import orchestrator from "@/tests/orchestrator.ts";
import database from "@/infra/database.ts";

// A rota conta os meses no fuso de Brasília; o banco roda em UTC.
const CURRENT_MONTH =
  "date_trunc('month', now() AT TIME ZONE 'America/Sao_Paulo') AT TIME ZONE 'America/Sao_Paulo'";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

async function getSummary() {
  const response = await fetch(`${orchestrator.API_URL}/usage/summary`);
  expect(response.status).toBe(200);
  return await response.json();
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

describe("GET /api/v1/usage/summary", () => {
  describe("Usuário anônimo", () => {
    test("Sem nenhum dado", async () => {
      const summary = await getSummary();

      // `toEqual` completo: nenhum dado pessoal pode aparecer na rota pública.
      expect(summary).toEqual({
        generated_at: expect.any(String),
        certificates: {
          current_month: 0,
          by_month: Array.from({ length: 6 }, () => ({
            month: expect.stringMatching(/^\d{4}-\d{2}$/),
            total: 0,
          })),
        },
        top_usage: { period_days: 30, items: [] },
        users_total: 0,
        pocket_cards_total: 0,
        characters_total: 0,
      });
      expect(new Date(summary.generated_at).toISOString()).toBe(
        summary.generated_at,
      );
    });

    test("Contando certidões, usuários, cartas marcadas, fichas e uso das ferramentas", async () => {
      const { user } = await orchestrator.createUserWithFeatures([]);
      const deletedUser = await orchestrator.createUser();
      await database.query({
        text: `
          UPDATE
            users
          SET
            deleted_at = now()
          WHERE
            id = $1
        ;`,
        values: [deletedUser.id],
      });

      await createCertificate(user.id, 1);
      await createCertificate(user.id, 2);
      await createCertificate(
        user.id,
        3,
        `${CURRENT_MONTH} - interval '2 months' + interval '12 hours'`,
      );
      await createCertificate(
        user.id,
        4,
        `${CURRENT_MONTH} - interval '2 years'`,
      );

      await orchestrator.createPocketCatalog();
      await database.query({
        text: `
          INSERT INTO
            user_pocket_cards (user_id, card_id)
          VALUES
            ($1, 'T1-001'),
            ($1, 'T1-002'),
            ($2, 'T1-003')
        ;`,
        values: [user.id, deletedUser.id],
      });

      await database.query(`
        INSERT INTO
          usage_daily_counts (day, kind, slug, total)
        VALUES
          (current_date, 'tool', 'qr-code', 7),
          (current_date, 'tool', 'pdf-merger', 3),
          (current_date, 'entertainment', 'mtg-adventure-creator', 5),
          (current_date, 'tool', 'ferramenta-removida', 99),
          (current_date - 60, 'tool', 'cpf-tester', 50)
      ;`);

      await database.query(`
        INSERT INTO
          character_daily_counts (day, total)
        VALUES
          (current_date, 4),
          (current_date - 40, 6)
      ;`);

      const summary = await getSummary();

      expect(summary.characters_total).toBe(10);
      expect(summary.certificates.current_month).toBe(2);
      expect(
        summary.certificates.by_month.map(
          (month: { total: number }) => month.total,
        ),
      ).toEqual([0, 0, 0, 1, 0, 2]);
      expect(summary.users_total).toBe(1);
      expect(summary.pocket_cards_total).toBe(2);
      expect(summary.top_usage.items).toEqual([
        { kind: "tool", slug: "qr-code", total: 7 },
        { kind: "entertainment", slug: "mtg-adventure-creator", total: 5 },
        { kind: "tool", slug: "pdf-merger", total: 3 },
      ]);
    });

    test("Com uma certidão excluída, que não entra na contagem", async () => {
      const { user } = await orchestrator.createUserWithFeatures([]);
      await createCertificate(user.id, 5);
      const { certificates: before } = await getSummary();
      await database.query(`
        UPDATE
          certificates
        SET
          deleted_at = now()
        WHERE
          protocol_number = 5
      ;`);

      const { certificates: after } = await getSummary();

      expect(after.current_month).toBe(before.current_month - 1);
    });
  });
});
