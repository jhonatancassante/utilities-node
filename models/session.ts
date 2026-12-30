import crypto from "node:crypto";
import database, { type DatabaseClient } from "@/infra/database.ts";
import {
  BannedUserError,
  TimedOutUserError,
  UnauthorizedError,
} from "@/infra/errors.ts";

export type Session = {
  id: string;
  token: string;
  user_id: string;
  expires_at: Date;
  created_at: Date;
  updated_at: Date;
};

type AccountStatus = { banned_at: Date | null; timeout_active: boolean | null };

const EXPIRATION_IN_MILLISECONDS = 30 * 24 * 60 * 60 * 1000; // 30 dias

// O banco guarda só o hash: quem ler a tabela não consegue usar as sessões.
function hashToken(token: string | undefined) {
  return crypto.createHash("sha256").update(String(token)).digest("hex");
}

// Devolve a sessão com o token original, que só existe aqui e no cookie.
async function create(userId: string) {
  const token = crypto.randomBytes(48).toString("hex");
  const expiresAt = getExpiresAt();

  return database.transaction(async (client) => {
    const userFound = await runSelectQuery(client, userId);

    if (userFound.banned_at) {
      throw new BannedUserError({});
    }

    if (userFound.timeout_active) {
      throw new TimedOutUserError({});
    }

    // Limpeza das sessões vencidas (inclusive as encerradas no logout).
    await runDeleteQuery(client, userId);
    const newSession = await runInsertQuery(
      client,
      hashToken(token),
      userId,
      expiresAt,
    );

    return { ...newSession, token };
  });

  async function runSelectQuery(client: DatabaseClient, userId: string) {
    const results = await client.query<AccountStatus>({
      text: `
        SELECT
          banned_at,
          timeout_until > NOW() AS timeout_active
        FROM
          users
        WHERE
          id = $1
        FOR UPDATE
      ;`,
      values: [userId],
    });

    if (results.rowCount === 0) {
      throw new UnauthorizedError({
        message: "Não foi possível autenticar seu usuário no sistema.",
        action:
          "Verifique se digitou o e-mail e a senha corretamente e tente novamente.",
      });
    }

    return results.rows[0]!;
  }

  async function runDeleteQuery(client: DatabaseClient, userId: string) {
    await client.query({
      text: `
        DELETE FROM
          sessions
        WHERE
          user_id = $1
          AND expires_at < NOW() - interval '30 days'
      ;`,
      values: [userId],
    });
  }

  async function runInsertQuery(
    client: DatabaseClient,
    tokenHash: string,
    userId: string,
    expiresAt: Date,
  ) {
    const results = await client.query<Session>({
      text: `
        INSERT INTO
          sessions (token, user_id, expires_at)
        VALUES
          ($1, $2, $3)
        RETURNING
          *
      ;`,
      values: [tokenHash, userId, expiresAt],
    });

    return results.rows[0]!;
  }
}

async function findOneValidByToken(sessionToken: string | undefined) {
  const sessionFound = await runSelectQuery(sessionToken);

  return sessionFound;

  async function runSelectQuery(sessionToken: string | undefined) {
    const results = await database.query<Session>({
      text: `
        SELECT
          sessions.*
        FROM
          sessions
          INNER JOIN users ON users.id = sessions.user_id
        WHERE
          sessions.token = $1
          AND sessions.expires_at > NOW()
          AND users.banned_at IS NULL
          AND (
            users.timeout_until IS NULL
            OR users.timeout_until <= NOW()
          )
        LIMIT
          1
      ;`,
      values: [hashToken(sessionToken)],
    });

    if (results.rowCount === 0) {
      throw new UnauthorizedError({
        message: "Usuário não possui sessão ativa.",
        action: "Verifique se este usuário está logado e tente novamente.",
      });
    }

    return results.rows[0]!;
  }
}

async function renew(sessionId: string) {
  const expiresAt = getExpiresAt();

  return database.transaction(async (client) => {
    const sessionOwner = await runSelectQuery(client, sessionId);

    const canRenew =
      sessionOwner && !sessionOwner.banned_at && !sessionOwner.timeout_active;
    const renewedSession =
      canRenew && (await runUpdateQuery(client, sessionId, expiresAt));

    if (!renewedSession) {
      throw new UnauthorizedError({
        message: "Usuário não possui sessão ativa.",
        action: "Verifique se este usuário está logado e tente novamente.",
      });
    }

    return renewedSession;
  });

  async function runSelectQuery(client: DatabaseClient, sessionId: string) {
    const results = await client.query<AccountStatus>({
      text: `
        SELECT
          users.banned_at,
          users.timeout_until > NOW() AS timeout_active
        FROM
          sessions
          INNER JOIN users ON users.id = sessions.user_id
        WHERE
          sessions.id = $1
        FOR UPDATE OF
          users
      ;`,
      values: [sessionId],
    });

    return results.rows[0];
  }

  // Sair ou trocar a senha enquanto isto espera a trava da conta vence a sessão:
  // ela não pode voltar a valer.
  async function runUpdateQuery(
    client: DatabaseClient,
    sessionId: string,
    expiresAt: Date,
  ) {
    const results = await client.query<Session>({
      text: `
        UPDATE
          sessions
        SET
          expires_at = $2,
          updated_at = timezone('utc', now())
        WHERE
          id = $1
          AND expires_at > NOW()
        RETURNING
          *
      ;`,
      values: [sessionId, expiresAt],
    });

    return results.rows[0];
  }
}

async function expireById(sessionId: string) {
  const expiredSession = await runUpdateQuery(sessionId);
  return expiredSession;

  async function runUpdateQuery(sessionId: string) {
    const results = await database.query<Session>({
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

    return results.rows[0]!;
  }
}

// Links e códigos já enviados (troca de e-mail, senha e login) deixam de valer
// quando o e-mail ou a senha muda: podem estar com quem perdeu o acesso.
async function cancelPendingLinks(userId: string, client: DatabaseClient) {
  await runUpdateQuery(client, userId);

  async function runUpdateQuery(client: DatabaseClient, userId: string) {
    await client.query({
      text: `
        WITH
          canceled_email_changes AS (
            DELETE FROM
              user_email_change_tokens
            WHERE
              user_id = $1
          ),
          canceled_login_codes AS (
            DELETE FROM
              login_codes
            WHERE
              user_id = $1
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
}

async function expireAllByUserId(
  userId: string,
  client: DatabaseClient = database,
) {
  const expiredSessions = await runUpdateQuery(client, userId);
  await cancelPendingLinks(userId, client);

  return expiredSessions;

  async function runUpdateQuery(client: DatabaseClient, userId: string) {
    const results = await client.query<Pick<Session, "id">>({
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

    return results.rows;
  }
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
