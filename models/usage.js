import database from "@/infra/database.js";
import { ValidationError } from "@/infra/errors.js";
import { tools } from "@/configs/tools.js";
import { entertainmentApps } from "@/configs/entertainment.js";
import { createTtlCache } from "@/lib/server/ttl-cache.js";

// Só guarda contagens agregadas por dia (tabela usage_daily_counts): nenhum
// dado pessoal é registrado.
const TIME_ZONE = "America/Sao_Paulo";
const SUMMARY_MONTHS = 6;
const TOP_USAGE_DAYS = 30;
const TOP_USAGE_LIMIT = 5;
const SUMMARY_CACHE_MILLISECONDS = 5 * 60 * 1000;

const TRACKABLE_SLUGS = Object.freeze({
  tool: tools.filter((tool) => tool.isAvailable).map((tool) => tool.slug),
  entertainment: entertainmentApps.map((app) => app.slug),
});

// Em desenvolvimento e nos testes os números precisam refletir o banco na hora.
const summaryCache = createTtlCache({
  ttlInMilliseconds:
    process.env.NODE_ENV === "production" ? SUMMARY_CACHE_MILLISECONDS : 0,
});

function validateEvent(inputValues) {
  const { kind, slug } = inputValues ?? {};

  if (!TRACKABLE_SLUGS[kind]?.includes(slug)) {
    throw new ValidationError({
      message: "A ferramenta ou aplicação informada não é válida.",
      action:
        'Envie `kind` ("tool" ou "entertainment") e o `slug` de uma ferramenta ou aplicação existente.',
    });
  }

  return { kind, slug };
}

async function recordEvent(inputValues) {
  const { kind, slug } = validateEvent(inputValues);

  await database.query({
    text: `
      INSERT INTO usage_daily_counts (day, kind, slug, total)
      VALUES (
        (now() AT TIME ZONE '${TIME_ZONE}')::date,
        $1,
        $2,
        1
      )
      ON CONFLICT (day, kind, slug)
      DO UPDATE SET total = usage_daily_counts.total + 1
    ;`,
    values: [kind, slug],
  });

  return { kind, slug };
}

async function loadSummary() {
  const [monthsResult, usageResult, usersResult, cardsResult] =
    await Promise.all([
      database.query({
        text: `
          WITH months AS (
            SELECT generate_series(
              date_trunc('month', now() AT TIME ZONE '${TIME_ZONE}')
                - make_interval(months => $1 - 1),
              date_trunc('month', now() AT TIME ZONE '${TIME_ZONE}'),
              interval '1 month'
            ) AS month
          )
          SELECT
            to_char(months.month, 'YYYY-MM') AS month,
            COUNT(certificates.id)::int AS total
          FROM months
          LEFT JOIN certificates
            ON certificates.deleted_at IS NULL
            AND date_trunc('month', certificates.created_at AT TIME ZONE '${TIME_ZONE}') = months.month
          GROUP BY months.month
          ORDER BY months.month
        ;`,
        values: [SUMMARY_MONTHS],
      }),
      database.query({
        text: `
          SELECT kind, slug, SUM(total)::int AS total
          FROM usage_daily_counts
          WHERE day > (now() AT TIME ZONE '${TIME_ZONE}')::date - $1::int
          GROUP BY kind, slug
          ORDER BY total DESC, slug ASC
        ;`,
        values: [TOP_USAGE_DAYS],
      }),
      database.query(
        "SELECT COUNT(*)::int AS total FROM users WHERE deleted_at IS NULL;",
      ),
      database.query(`
        SELECT COUNT(*)::int AS total
        FROM user_pocket_cards
        INNER JOIN users
          ON users.id = user_pocket_cards.user_id
          AND users.deleted_at IS NULL
      ;`),
    ]);

  const byMonth = monthsResult.rows;

  return {
    generated_at: new Date().toISOString(),
    certificates: {
      current_month: byMonth.at(-1)?.total ?? 0,
      by_month: byMonth,
    },
    top_usage: {
      period_days: TOP_USAGE_DAYS,
      items: usageResult.rows
        .filter((row) => TRACKABLE_SLUGS[row.kind]?.includes(row.slug))
        .slice(0, TOP_USAGE_LIMIT),
    },
    users_total: usersResult.rows[0].total,
    pocket_cards_total: cardsResult.rows[0].total,
  };
}

async function getSummary() {
  return summaryCache.get(loadSummary);
}

const usage = {
  recordEvent,
  getSummary,
  clearSummaryCache: summaryCache.clear,
};

export default usage;
