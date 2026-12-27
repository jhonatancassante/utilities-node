import database from "@/infra/database.js";
import { ValidationError } from "@/infra/errors.js";
import { tools } from "@/configs/tools.js";
import { entertainmentApps } from "@/configs/entertainment.js";
import { createTtlCache } from "@/lib/server/ttl-cache.js";

// Só guarda contagens agregadas por dia (tabela usage_daily_counts): nenhum
// dado pessoal é registrado.
const TIME_ZONE = "America/Sao_Paulo";
const TODAY = `(now() AT TIME ZONE '${TIME_ZONE}')::date`;
const SUMMARY_MONTHS = 6;
const DETAIL_MONTHS = 12;
const TOP_USAGE_DAYS = 30;
const TOP_USAGE_LIMIT = 5;
const DETAIL_DEFAULT_DAYS = 30;
const DETAIL_MAX_DAYS = 365;
const SUMMARY_CACHE_IN_MILLISECONDS = 5 * 60 * 1000; // 5 minutos

const TRACKABLE_SLUGS = Object.freeze({
  tool: tools.filter((tool) => tool.isAvailable).map((tool) => tool.slug),
  entertainment: entertainmentApps.map((app) => app.slug),
});

// Em desenvolvimento e nos testes os números precisam refletir o banco na hora.
const summaryCache = createTtlCache({
  ttlInMilliseconds:
    process.env.NODE_ENV === "production" ? SUMMARY_CACHE_IN_MILLISECONDS : 0,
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

  await runInsertQuery(kind, slug);

  return { kind, slug };

  async function runInsertQuery(kind, slug) {
    await database.query({
      text: `
        INSERT INTO
          usage_daily_counts (day, kind, slug, total)
        VALUES
          (${TODAY}, $1, $2, 1)
        ON CONFLICT (day, kind, slug) DO UPDATE
        SET
          total = usage_daily_counts.total + 1
      ;`,
      values: [kind, slug],
    });
  }
}

// Ficha de personagem criada (assistente concluído), por quem tem conta ou não.
async function recordCharacterCreated() {
  await runInsertQuery();

  return { recorded: true };

  async function runInsertQuery() {
    await database.query({
      text: `
        INSERT INTO
          character_daily_counts (day, total)
        VALUES
          (${TODAY}, 1)
        ON CONFLICT (day) DO UPDATE
        SET
          total = character_daily_counts.total + 1
      ;`,
    });
  }
}

const MONTHS_CTE = `
  WITH
    months AS (
      SELECT
        generate_series(
          date_trunc('month', now() AT TIME ZONE '${TIME_ZONE}') - make_interval(months => $1 - 1),
          date_trunc('month', now() AT TIME ZONE '${TIME_ZONE}'),
          interval '1 month'
        ) AS month
    )
`;

// Certidões emitidas (não excluídas) por mês, do mais antigo ao atual.
async function findCertificatesByMonth(months) {
  const certificatesByMonth = await runSelectQuery(months);

  return certificatesByMonth;

  async function runSelectQuery(months) {
    const results = await database.query({
      text: `
        ${MONTHS_CTE}
        SELECT
          to_char(months.month, 'YYYY-MM') AS month,
          COUNT(certificates.id)::int AS total
        FROM
          months
          LEFT JOIN certificates ON certificates.deleted_at IS NULL
          AND date_trunc('month', certificates.created_at AT TIME ZONE '${TIME_ZONE}') = months.month
        GROUP BY
          months.month
        ORDER BY
          months.month
      ;`,
      values: [months],
    });

    return results.rows;
  }
}

async function loadSummary() {
  const [
    certificatesByMonth,
    usageByItem,
    usersTotal,
    pocketCardsTotal,
    charactersTotal,
  ] = await Promise.all([
    findCertificatesByMonth(SUMMARY_MONTHS),
    runSelectUsageQuery(TOP_USAGE_DAYS),
    runSelectUsersQuery(),
    runSelectPocketCardsQuery(),
    runSelectCharactersQuery(),
  ]);

  return {
    generated_at: new Date().toISOString(),
    certificates: {
      current_month: certificatesByMonth.at(-1)?.total ?? 0,
      by_month: certificatesByMonth,
    },
    top_usage: {
      period_days: TOP_USAGE_DAYS,
      items: usageByItem
        .filter((row) => TRACKABLE_SLUGS[row.kind]?.includes(row.slug))
        .slice(0, TOP_USAGE_LIMIT),
    },
    users_total: usersTotal,
    pocket_cards_total: pocketCardsTotal,
    characters_total: charactersTotal,
  };

  async function runSelectUsageQuery(periodDays) {
    const results = await database.query({
      text: `
        SELECT
          kind,
          slug,
          SUM(total)::int AS total
        FROM
          usage_daily_counts
        WHERE
          day > ${TODAY} - $1::int
        GROUP BY
          kind,
          slug
        ORDER BY
          total DESC,
          slug ASC
      ;`,
      values: [periodDays],
    });

    return results.rows;
  }

  async function runSelectUsersQuery() {
    const results = await database.query({
      text: `
        SELECT
          COUNT(*)::int AS total
        FROM
          users
        WHERE
          deleted_at IS NULL
      ;`,
    });

    return results.rows[0].total;
  }

  async function runSelectPocketCardsQuery() {
    const results = await database.query({
      text: `
        SELECT
          COUNT(*)::int AS total
        FROM
          user_pocket_cards
          INNER JOIN users ON users.id = user_pocket_cards.user_id
          AND users.deleted_at IS NULL
      ;`,
    });

    return results.rows[0].total;
  }

  async function runSelectCharactersQuery() {
    const results = await database.query({
      text: `
        SELECT
          COALESCE(SUM(total), 0)::int AS total
        FROM
          character_daily_counts
      ;`,
    });

    return results.rows[0].total;
  }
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
    usageByItem,
    usageByDay,
    usageByMonth,
    certificatesByMonth,
    certificatesPeriodTotal,
    users,
    pocket,
    charactersByMonth,
    charactersPeriodTotal,
  ] = await Promise.all([
    runSelectItemsQuery(periodDays),
    runSelectDaysQuery(periodDays, filter),
    runSelectMonthsQuery(DETAIL_MONTHS, filter),
    findCertificatesByMonth(DETAIL_MONTHS),
    runSelectCertificatesQuery(periodDays),
    runSelectUsersQuery(periodDays),
    runSelectPocketQuery(),
    runSelectCharactersByMonthQuery(DETAIL_MONTHS),
    runSelectCharactersQuery(periodDays),
  ]);

  const totalsByItem = new Map(
    usageByItem.map((row) => [`${row.kind}:${row.slug}`, row.total]),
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
    total: usageByDay.reduce((sum, row) => sum + row.total, 0),
    by_item: byItem,
    by_day: usageByDay,
    usage_by_month: usageByMonth,
    certificates: {
      current_month: certificatesByMonth.at(-1)?.total ?? 0,
      period_total: certificatesPeriodTotal,
      by_month: certificatesByMonth,
    },
    users,
    pocket,
    characters: {
      current_month: charactersByMonth.at(-1)?.total ?? 0,
      period_total: charactersPeriodTotal,
      by_month: charactersByMonth,
    },
  };

  async function runSelectItemsQuery(periodDays) {
    const results = await database.query({
      text: `
        SELECT
          kind,
          slug,
          SUM(total)::int AS total
        FROM
          usage_daily_counts
        WHERE
          day > ${TODAY} - $1::int
        GROUP BY
          kind,
          slug
      ;`,
      values: [periodDays],
    });

    return results.rows;
  }

  async function runSelectDaysQuery(periodDays, filter) {
    const results = await database.query({
      text: `
        WITH
          days AS (
            SELECT
              generate_series(${TODAY} - ($1::int - 1), ${TODAY}, interval '1 day')::date AS day
          )
        SELECT
          to_char(days.day, 'YYYY-MM-DD') AS day,
          COALESCE(SUM(usage_daily_counts.total), 0)::int AS total
        FROM
          days
          LEFT JOIN usage_daily_counts ON usage_daily_counts.day = days.day
          AND (
            $2::text IS NULL
            OR (
              usage_daily_counts.kind = $2::text
              AND usage_daily_counts.slug = $3::text
            )
          )
        GROUP BY
          days.day
        ORDER BY
          days.day DESC
      ;`,
      values: [periodDays, filter?.kind ?? null, filter?.slug ?? null],
    });

    return results.rows;
  }

  async function runSelectMonthsQuery(months, filter) {
    const results = await database.query({
      text: `
        ${MONTHS_CTE}
        SELECT
          to_char(months.month, 'YYYY-MM') AS month,
          COALESCE(SUM(usage_daily_counts.total), 0)::int AS total
        FROM
          months
          LEFT JOIN usage_daily_counts ON date_trunc('month', usage_daily_counts.day::timestamp) = months.month
          AND (
            $2::text IS NULL
            OR (
              usage_daily_counts.kind = $2::text
              AND usage_daily_counts.slug = $3::text
            )
          )
        GROUP BY
          months.month
        ORDER BY
          months.month
      ;`,
      values: [months, filter?.kind ?? null, filter?.slug ?? null],
    });

    return results.rows;
  }

  async function runSelectCertificatesQuery(periodDays) {
    const results = await database.query({
      text: `
        SELECT
          COUNT(*)::int AS total
        FROM
          certificates
        WHERE
          deleted_at IS NULL
          AND (created_at AT TIME ZONE '${TIME_ZONE}')::date > ${TODAY} - $1::int
      ;`,
      values: [periodDays],
    });

    return results.rows[0].total;
  }

  async function runSelectUsersQuery(periodDays) {
    const results = await database.query({
      text: `
        SELECT
          COUNT(*)::int AS total,
          COUNT(*) FILTER (
            WHERE
              (created_at AT TIME ZONE '${TIME_ZONE}')::date > ${TODAY} - $1::int
          )::int AS new_in_period
        FROM
          users
        WHERE
          deleted_at IS NULL
      ;`,
      values: [periodDays],
    });

    return results.rows[0];
  }

  async function runSelectPocketQuery() {
    const results = await database.query({
      text: `
        SELECT
          COUNT(*)::int AS cards_total,
          COUNT(DISTINCT user_pocket_cards.user_id)::int AS users_total
        FROM
          user_pocket_cards
          INNER JOIN users ON users.id = user_pocket_cards.user_id
          AND users.deleted_at IS NULL
      ;`,
    });

    return results.rows[0];
  }

  async function runSelectCharactersByMonthQuery(months) {
    const results = await database.query({
      text: `
        ${MONTHS_CTE}
        SELECT
          to_char(months.month, 'YYYY-MM') AS month,
          COALESCE(SUM(character_daily_counts.total), 0)::int AS total
        FROM
          months
          LEFT JOIN character_daily_counts ON date_trunc('month', character_daily_counts.day::timestamp) = months.month
        GROUP BY
          months.month
        ORDER BY
          months.month
      ;`,
      values: [months],
    });

    return results.rows;
  }

  async function runSelectCharactersQuery(periodDays) {
    const results = await database.query({
      text: `
        SELECT
          COALESCE(SUM(total), 0)::int AS total
        FROM
          character_daily_counts
        WHERE
          day > ${TODAY} - $1::int
      ;`,
      values: [periodDays],
    });

    return results.rows[0].total;
  }
}

async function getSummary() {
  return summaryCache.get(loadSummary);
}

const usage = {
  recordEvent,
  recordCharacterCreated,
  getSummary,
  getDetail,
};

export default usage;
