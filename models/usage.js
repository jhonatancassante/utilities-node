import database from "@/infra/database.js";
import { ValidationError } from "@/infra/errors.js";
import { tools } from "@/configs/tools.js";
import { entertainmentApps } from "@/configs/entertainment.js";
import { createTtlCache } from "@/lib/server/ttl-cache.js";

// Só guarda contagens agregadas por dia (tabela usage_daily_counts): nenhum
// dado pessoal é registrado.
const TIME_ZONE = "America/Sao_Paulo";
const SUMMARY_MONTHS = 6;
const DETAIL_MONTHS = 12;
const TOP_USAGE_DAYS = 30;
const TOP_USAGE_LIMIT = 5;
const DETAIL_DEFAULT_DAYS = 30;
const DETAIL_MAX_DAYS = 365;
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

  if (
    typeof kind !== "string" ||
    !Object.hasOwn(TRACKABLE_SLUGS, kind) ||
    !TRACKABLE_SLUGS[kind].includes(slug)
  ) {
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

// Ficha de personagem criada (assistente concluído), por quem tem conta ou não.
async function recordCharacterCreated() {
  await database.query(`
    INSERT INTO character_daily_counts (day, total)
    VALUES ((now() AT TIME ZONE '${TIME_ZONE}')::date, 1)
    ON CONFLICT (day)
    DO UPDATE SET total = character_daily_counts.total + 1
  ;`);

  return { recorded: true };
}

const MONTHS_CTE = `
  WITH months AS (
    SELECT generate_series(
      date_trunc('month', now() AT TIME ZONE '${TIME_ZONE}')
        - make_interval(months => $1 - 1),
      date_trunc('month', now() AT TIME ZONE '${TIME_ZONE}'),
      interval '1 month'
    ) AS month
  )
`;

// Certidões emitidas (não excluídas) por mês, do mais antigo ao atual.
async function queryCertificatesByMonth(months) {
  const result = await database.query({
    text: `
      ${MONTHS_CTE}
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
    values: [months],
  });

  return result.rows;
}

// Fichas criadas por mês, do mais antigo ao atual.
async function queryCharactersByMonth(months) {
  const result = await database.query({
    text: `
      ${MONTHS_CTE}
      SELECT
        to_char(months.month, 'YYYY-MM') AS month,
        COALESCE(SUM(character_daily_counts.total), 0)::int AS total
      FROM months
      LEFT JOIN character_daily_counts
        ON date_trunc('month', character_daily_counts.day::timestamp) = months.month
      GROUP BY months.month
      ORDER BY months.month
    ;`,
    values: [months],
  });

  return result.rows;
}

async function loadSummary() {
  const [
    monthsResult,
    usageResult,
    usersResult,
    cardsResult,
    charactersResult,
  ] = await Promise.all([
    queryCertificatesByMonth(SUMMARY_MONTHS),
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
    database.query(
      "SELECT COALESCE(SUM(total), 0)::int AS total FROM character_daily_counts;",
    ),
  ]);

  const byMonth = monthsResult;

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
    characters_total: charactersResult.rows[0].total,
  };
}

function parseDays(value) {
  if (value === undefined || value === "") {
    return DETAIL_DEFAULT_DAYS;
  }

  const days = Number(value);

  if (!Number.isInteger(days) || days < 1 || days > DETAIL_MAX_DAYS) {
    throw new ValidationError({
      message: "O período informado não é válido.",
      action: `Informe \`days\` com um número inteiro de 1 a ${DETAIL_MAX_DAYS}.`,
    });
  }

  return days;
}

// Detalhamento para a administração: total por ferramenta/aplicação e total
// por dia no período, mais os mesmos números gerais da página inicial
// (certidões, usuários e cartas do Pocket) com mais detalhe. `kind` e `slug` (opcionais, juntos) filtram os dias.
async function getDetail({ days, kind, slug } = {}) {
  const periodDays = parseDays(days);
  const filter = kind || slug ? validateEvent({ kind, slug }) : null;

  const [
    itemsResult,
    daysResult,
    certificatesByMonth,
    certificatesPeriodResult,
    usageByMonthResult,
    usersResult,
    pocketResult,
    charactersByMonth,
    charactersPeriodResult,
  ] = await Promise.all([
    database.query({
      text: `
        SELECT kind, slug, SUM(total)::int AS total
        FROM usage_daily_counts
        WHERE day > (now() AT TIME ZONE '${TIME_ZONE}')::date - $1::int
        GROUP BY kind, slug
      ;`,
      values: [periodDays],
    }),
    database.query({
      text: `
        WITH days AS (
          SELECT generate_series(
            (now() AT TIME ZONE '${TIME_ZONE}')::date - ($1::int - 1),
            (now() AT TIME ZONE '${TIME_ZONE}')::date,
            interval '1 day'
          )::date AS day
        )
        SELECT
          to_char(days.day, 'YYYY-MM-DD') AS day,
          COALESCE(SUM(usage_daily_counts.total), 0)::int AS total
        FROM days
        LEFT JOIN usage_daily_counts
          ON usage_daily_counts.day = days.day
          AND (
            $2::text IS NULL
            OR (usage_daily_counts.kind = $2::text AND usage_daily_counts.slug = $3::text)
          )
        GROUP BY days.day
        ORDER BY days.day DESC
      ;`,
      values: [periodDays, filter?.kind ?? null, filter?.slug ?? null],
    }),
    queryCertificatesByMonth(DETAIL_MONTHS),
    database.query({
      text: `
        SELECT COUNT(*)::int AS total
        FROM certificates
        WHERE deleted_at IS NULL
          AND (created_at AT TIME ZONE '${TIME_ZONE}')::date
            > (now() AT TIME ZONE '${TIME_ZONE}')::date - $1::int
      ;`,
      values: [periodDays],
    }),
    database.query({
      text: `
        ${MONTHS_CTE}
        SELECT
          to_char(months.month, 'YYYY-MM') AS month,
          COALESCE(SUM(usage_daily_counts.total), 0)::int AS total
        FROM months
        LEFT JOIN usage_daily_counts
          ON date_trunc('month', usage_daily_counts.day::timestamp) = months.month
          AND (
            $2::text IS NULL
            OR (usage_daily_counts.kind = $2::text AND usage_daily_counts.slug = $3::text)
          )
        GROUP BY months.month
        ORDER BY months.month
      ;`,
      values: [DETAIL_MONTHS, filter?.kind ?? null, filter?.slug ?? null],
    }),
    database.query({
      text: `
        SELECT
          COUNT(*)::int AS total,
          COUNT(*) FILTER (
            WHERE (created_at AT TIME ZONE '${TIME_ZONE}')::date
              > (now() AT TIME ZONE '${TIME_ZONE}')::date - $1::int
          )::int AS new_in_period
        FROM users
        WHERE deleted_at IS NULL
      ;`,
      values: [periodDays],
    }),
    database.query(`
      SELECT
        COUNT(*)::int AS cards_total,
        COUNT(DISTINCT user_pocket_cards.user_id)::int AS users_total
      FROM user_pocket_cards
      INNER JOIN users
        ON users.id = user_pocket_cards.user_id
        AND users.deleted_at IS NULL
    ;`),
    queryCharactersByMonth(DETAIL_MONTHS),
    database.query({
      text: `
        SELECT COALESCE(SUM(total), 0)::int AS total
        FROM character_daily_counts
        WHERE day > (now() AT TIME ZONE '${TIME_ZONE}')::date - $1::int
      ;`,
      values: [periodDays],
    }),
  ]);

  const totalsByItem = new Map(
    itemsResult.rows.map((row) => [`${row.kind}:${row.slug}`, row.total]),
  );
  const byItem = Object.entries(TRACKABLE_SLUGS)
    .flatMap(([itemKind, slugs]) =>
      slugs.map((itemSlug) => ({
        kind: itemKind,
        slug: itemSlug,
        total: totalsByItem.get(`${itemKind}:${itemSlug}`) ?? 0,
      })),
    )
    .sort((a, b) => b.total - a.total || a.slug.localeCompare(b.slug));

  return {
    period_days: periodDays,
    kind: filter?.kind ?? null,
    slug: filter?.slug ?? null,
    total: daysResult.rows.reduce((sum, row) => sum + row.total, 0),
    by_item: byItem,
    by_day: daysResult.rows,
    usage_by_month: usageByMonthResult.rows,
    certificates: {
      current_month: certificatesByMonth.at(-1)?.total ?? 0,
      period_total: certificatesPeriodResult.rows[0].total,
      by_month: certificatesByMonth,
    },
    users: usersResult.rows[0],
    pocket: pocketResult.rows[0],
    characters: {
      current_month: charactersByMonth.at(-1)?.total ?? 0,
      period_total: charactersPeriodResult.rows[0].total,
      by_month: charactersByMonth,
    },
  };
}

async function getSummary() {
  return summaryCache.get(loadSummary);
}

const usage = {
  recordEvent,
  recordCharacterCreated,
  getSummary,
  getDetail,
  clearSummaryCache: summaryCache.clear,
};

export default usage;
