import database from "@/infra/database.js";
import { ValidationError } from "@/infra/errors.js";
import { normalizeSearchText } from "@/lib/shared/search-text.js";

export const MAX_PAGE_SIZE = 500;
const DEFAULT_PAGE_SIZE = 10;
const ACCENTED = "áàâãäéèêëíìîïóòôõöúùûüçñ";
const PLAIN = "aaaaaeeeeiiiiooooouuuucn";

export function parseIntegerParam(name, value, { min = 1, max = 9999 } = {}) {
  const number = Number(value);
  if (!Number.isInteger(number) || number < min || number > max) {
    throw new ValidationError({
      message: `O parâmetro ${name} deve ser um número inteiro entre ${min} e ${max}.`,
      action: "Revise os filtros da listagem e tente novamente.",
    });
  }
  return number;
}

// Uma página de uma listagem, com pesquisa e ordenação feitas no banco.
// Devolve { records, total, page }; `page` volta para a última existente quando
// a pedida não existe mais (ex.: depois de uma exclusão).
//
// - `from`, `select`, `defaultOrder`: SQL fixo do model.
// - `conditions`: SQL fixo ou [SQL com um `?`, valor].
// - `searchColumns`: colunas em que `query.search` procura, sem acentos.
// - `sortColumns`: { nome aceito em `query.sort`: SQL da coluna }.
// - `query`: parâmetros recebidos na URL.
async function findPage({
  from,
  select = "*",
  conditions = [],
  searchColumns,
  sortColumns = {},
  defaultOrder,
  query = {},
}) {
  const pageSize = parseIntegerParam(
    "page_size",
    query.page_size ?? DEFAULT_PAGE_SIZE,
    { max: MAX_PAGE_SIZE },
  );
  const requestedPage = parseIntegerParam("page", query.page ?? 1, {
    max: 1_000_000,
  });

  if (query.sort !== undefined && !Object.hasOwn(sortColumns, query.sort)) {
    throw new ValidationError({
      message: "A listagem não pode ser ordenada por esta coluna.",
      action: `Use uma das colunas: ${Object.keys(sortColumns).join(", ")}.`,
    });
  }

  const values = [];
  const allConditions = [...conditions];
  const term = normalizeSearchText(query.search).trim();
  if (term) {
    allConditions.push([
      `strpos(translate(lower(concat_ws(' ', ${searchColumns.join(", ")})), '${ACCENTED}', '${PLAIN}'), ?) > 0`,
      term,
    ]);
  }
  const clauses = allConditions.map((condition) => {
    if (typeof condition === "string") {
      return condition;
    }
    values.push(condition[1]);
    return condition[0].replace("?", `$${values.length}`);
  });
  const where = clauses.length ? clauses.join(" AND ") : "true";

  const total = await runSelectTotalQuery();
  const page = Math.min(
    requestedPage,
    Math.max(1, Math.ceil(total / pageSize)),
  );

  const order = query.sort
    ? `${sortColumns[query.sort]} ${query.direction === "desc" ? "DESC" : "ASC"} NULLS LAST, ${defaultOrder}`
    : defaultOrder;
  const records = await runSelectRecordsQuery(order, page);

  return { records, total, page };

  async function runSelectTotalQuery() {
    const results = await database.query({
      text: `
        SELECT
          COUNT(*)::int AS total
        FROM
          ${from}
        WHERE
          ${where}
      ;`,
      values,
    });

    return results.rows[0].total;
  }

  async function runSelectRecordsQuery(order, page) {
    const results = await database.query({
      text: `
        SELECT
          ${select}
        FROM
          ${from}
        WHERE
          ${where}
        ORDER BY
          ${order}
        LIMIT
          ${pageSize}
        OFFSET
          ${(page - 1) * pageSize}
      ;`,
      values,
    });

    return results.rows;
  }
}

export default findPage;
