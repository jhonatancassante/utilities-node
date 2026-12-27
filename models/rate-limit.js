import crypto from "node:crypto";

import database from "@/infra/database.js";
import { QuotaExceededError } from "@/infra/errors.js";

// Conta uma tentativa e recusa a partir de `limit` na janela. Fica no Postgres
// porque cada instância do servidor tem a própria memória.
async function consume(key, { limit, windowInSeconds }) {
  const attempt = await countAttempt(key, windowInSeconds);

  if (!attempt) {
    return;
  }

  const { hits, retry_after: retryAfterSeconds } = attempt;

  if (hits === 1) {
    await runDeleteQuery();
  }

  if (hits > limit) {
    throw new QuotaExceededError({
      message: "Muitas tentativas em pouco tempo.",
      action: `Aguarde ${Math.ceil(retryAfterSeconds / 60)} minuto(s) e tente novamente.`,
      retryAfterSeconds,
    });
  }

  async function runDeleteQuery() {
    await database.query({
      text: `
        DELETE FROM
          rate_limits
        WHERE
          expires_at <= NOW()
      ;`,
    });
  }
}

async function countAttempt(key, windowInSeconds) {
  const keyHash = crypto.createHash("sha256").update(key).digest("hex");

  try {
    return await runInsertQuery(keyHash, windowInSeconds);
  } catch (error) {
    // Logo após o deploy a tabela ainda não existe, e o administrador precisa
    // entrar para executar a migration que a cria.
    if (error.cause?.code === "42P01") {
      return null;
    }
    throw error;
  }

  async function runInsertQuery(keyHash, windowInSeconds) {
    const results = await database.query({
      text: `
        INSERT INTO
          rate_limits (key, hits, expires_at)
        VALUES
          ($1, 1, NOW() + make_interval(secs => $2))
        ON CONFLICT (key) DO UPDATE
        SET
          hits = CASE
            WHEN rate_limits.expires_at <= NOW() THEN 1
            ELSE rate_limits.hits + 1
          END,
          expires_at = CASE
            WHEN rate_limits.expires_at <= NOW() THEN EXCLUDED.expires_at
            ELSE rate_limits.expires_at
          END
        RETURNING
          hits,
          CEIL(
            EXTRACT(
              EPOCH
              FROM
                expires_at - NOW()
            )
          )::int AS retry_after
      ;`,
      values: [keyHash, windowInSeconds],
    });

    return results.rows[0];
  }
}

const rateLimit = { consume };

export default rateLimit;
