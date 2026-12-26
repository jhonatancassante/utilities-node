import crypto from "node:crypto";
import database from "@/infra/database.js";
import {
  BannedUserError,
  TimedOutUserError,
  UnauthorizedError,
} from "@/infra/errors.js";

const EXPIRATION_IN_MILLISECONDS = 30 * 24 * 60 * 60 * 1000; // 30 DIAS

// O banco guarda só o hash: quem ler a tabela não consegue usar as sessões.
function hashToken(token) {
  return crypto.createHash("sha256").update(String(token)).digest("hex");
}

// Devolve a sessão com o token original, que só existe aqui e no cookie.
async function create(userId) {
  const token = crypto.randomBytes(48).toString("hex");
  const expiresAt = getExpiresAt();

  return database.transaction(async (client) => {
    const userResults = await client.query({
      text: "SELECT banned_at, timeout_until > NOW() AS timeout_active FROM users WHERE id = $1 FOR UPDATE;",
      values: [userId],
    });

    if (userResults.rowCount === 0) {
      throw new UnauthorizedError({
        message: "Não foi possível autenticar seu usuário no sistema.",
        action:
          "Verifique se digitou o e-mail e a senha corretamente e tente novamente.",
      });
    }

    if (userResults.rows[0].banned_at) {
      throw new BannedUserError({});
    }

    if (userResults.rows[0].timeout_active) {
      throw new TimedOutUserError({});
    }

    // Limpeza das sessões vencidas (inclusive as encerradas no logout).
    await client.query({
      text: "DELETE FROM sessions WHERE user_id = $1 AND expires_at < NOW() - interval '30 days';",
      values: [userId],
    });

    const results = await client.query({
      text: `
        INSERT INTO
          sessions (token, user_id, expires_at)
        VALUES
          ($1, $2, $3)
        RETURNING
          *
        ;`,
      values: [hashToken(token), userId, expiresAt],
    });

    return { ...results.rows[0], token };
  });
}

async function findOneValidByToken(sessionToken) {
  const sessionFound = await runSelectQuery(sessionToken);

  return sessionFound;

  async function runSelectQuery(sessionToken) {
    const results = await database.query({
      text: `
        SELECT
          sessions.*
        FROM
          sessions
        INNER JOIN
          users
          ON users.id = sessions.user_id
        WHERE
          sessions.token = $1
          AND sessions.expires_at > NOW()
          AND users.banned_at IS NULL
          AND (users.timeout_until IS NULL OR users.timeout_until <= NOW())
        LIMIT 1
      ;`,
      values: [hashToken(sessionToken)],
    });

    if (results.rowCount === 0) {
      throw new UnauthorizedError({
        message: "Usuário não possui sessão ativa.",
        action: "Verifique se este usuário está logado e tente novamente.",
      });
    }

    return results.rows[0];
  }
}

async function renew(sessionId) {
  const expiresAt = getExpiresAt();

  return database.transaction(async (client) => {
    const userResults = await client.query({
      text: `
        SELECT
          users.banned_at,
          users.timeout_until > NOW() AS timeout_active
        FROM
          sessions
        INNER JOIN
          users
          ON users.id = sessions.user_id
        WHERE
          sessions.id = $1
        FOR UPDATE OF users
      ;`,
      values: [sessionId],
    });

    if (
      userResults.rowCount === 0 ||
      userResults.rows[0].banned_at ||
      userResults.rows[0].timeout_active
    ) {
      throw new UnauthorizedError({
        message: "Usuário não possui sessão ativa.",
        action: "Verifique se este usuário está logado e tente novamente.",
      });
    }

    const results = await client.query({
      text: `
        UPDATE
          sessions
        SET
          expires_at = $2,
          updated_at = timezone('utc', now())
        WHERE
          id = $1
        RETURNING
          *
      ;`,
      values: [sessionId, expiresAt],
    });

    return results.rows[0];
  });
}

async function expireById(sessionId) {
  const expiredSession = await runUpdateQuery(sessionId);
  return expiredSession;

  async function runUpdateQuery(sessionId) {
    const results = await database.query({
      text: `
        UPDATE
          sessions
        SET
          expires_at = expires_at - interval '1 year',
          updated_at = timezone('utc', now())
        WHERE
          id = $1
        RETURNING
          *
      ;`,
      values: [sessionId],
    });

    return results.rows[0];
  }
}

// Links e códigos já enviados (troca de e-mail, senha e login) deixam de valer
// quando o e-mail ou a senha muda: podem estar com quem perdeu o acesso.
async function cancelPendingLinks(userId, client) {
  await client.query({
    text: `
      WITH canceled_email_changes AS (
        DELETE FROM user_email_change_tokens WHERE user_id = $1
      ), canceled_login_codes AS (
        DELETE FROM login_codes WHERE user_id = $1
      )
      UPDATE
        user_password_reset_tokens
      SET
        used_at = timezone('utc', now()),
        updated_at = timezone('utc', now())
      WHERE
        user_id = $1
        AND used_at IS NULL
    ;`,
    values: [userId],
  });
}

async function expireAllByUserId(userId, client = database) {
  const results = await client.query({
    text: `
      UPDATE
        sessions
      SET
        expires_at = expires_at - interval '1 year',
        updated_at = timezone('utc', now())
      WHERE
        user_id = $1
      RETURNING
        id
    ;`,
    values: [userId],
  });
  await cancelPendingLinks(userId, client);

  return results.rows;
}

function getExpiresAt() {
  return new Date(Date.now() + EXPIRATION_IN_MILLISECONDS);
}

const session = {
  create,
  findOneValidByToken,
  renew,
  expireById,
  cancelPendingLinks,
  expireAllByUserId,
  EXPIRATION_IN_MILLISECONDS,
};

export default session;
