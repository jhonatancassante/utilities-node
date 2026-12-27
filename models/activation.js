import dedent from "dedent";

import email from "@/infra/email.js";
import database from "@/infra/database.js";
import webserver from "@/infra/webserver.js";
import {
  ACTIVE_USER_FEATURES,
  DEFAULT_ROLE_ID,
  ESSENTIAL_FEATURES,
} from "@/configs/features.js";
import { NotFoundError, ForbiddenError } from "@/infra/errors.js";
import { assertRecordId } from "@/lib/server/record-helpers.js";
import user from "@/models/user.js";
import authorization from "@/models/authorization.js";

export { ACTIVE_USER_FEATURES };

const INVALID_TOKEN_ERROR = {
  message:
    "O token de ativação utilizado não foi encontrado no sistema ou expirou.",
  action: "Faça um novo cadastro.",
};

const EXPIRATION_IN_MILLISECONDS = 15 * 60 * 1000; // 15 minutos

async function create(userId) {
  const expiresAt = new Date(Date.now() + EXPIRATION_IN_MILLISECONDS);

  const newToken = await runInsertQuery(userId, expiresAt);
  return newToken;

  async function runInsertQuery(userId, expiresAt) {
    const results = await database.query({
      text: `
        INSERT INTO
          user_activation_tokens (user_id, expires_at)
        VALUES
          ($1, $2)
        RETURNING
          *
        ;`,
      values: [userId, expiresAt],
    });

    return results.rows[0];
  }
}

async function findOneValidById(id) {
  assertRecordId(id, INVALID_TOKEN_ERROR);

  const foundedToken = await runSelectQuery(id);
  return foundedToken;

  async function runSelectQuery(id) {
    const results = await database.query({
      text: `
        SELECT
          *
        FROM
          user_activation_tokens
        WHERE
          id = $1
          AND expires_at > NOW()
          AND used_at IS NULL
        LIMIT 1
      ;`,
      values: [id],
    });

    if (results.rowCount === 0) {
      throw new NotFoundError(INVALID_TOKEN_ERROR);
    }

    return results.rows[0];
  }
}

// Libera o e-mail e o nome de usuário de cadastros que nunca foram ativados e
// cujo link já venceu. Quem já recebeu um perfil de acesso fica: pode ser o último
// Administrador geral. Devolve as contas removidas (para apagar as fotos).
async function removeExpiredSignups({ username, email }) {
  return await database.transaction(async (client) => {
    const removed = await client.query({
      text: `
        DELETE FROM users
        WHERE
          (LOWER(username) = LOWER($1) OR LOWER(email) = LOWER($2))
          AND features = ARRAY['read:activation_token']::varchar[]
          AND role_id IS NULL
          AND banned_at IS NULL
          AND EXISTS (
            SELECT 1 FROM user_activation_tokens WHERE user_id = users.id
          )
          AND NOT EXISTS (
            SELECT 1
            FROM user_activation_tokens
            WHERE
              user_id = users.id
              AND (used_at IS NOT NULL OR expires_at > NOW())
          )
        RETURNING id, profile_photo_public_id
      ;`,
      values: [username.trim(), email.trim()],
    });

    await client.query({
      text: "DELETE FROM user_activation_tokens WHERE user_id = ANY($1::uuid[]);",
      values: [removed.rows.map((item) => item.id)],
    });

    return removed.rows;
  });
}

// Sem o e-mail a conta não poderia ser ativada: vence o link na hora, para o
// próximo cadastro com os mesmos dados ser aceito.
async function expireToken(activationTokenId) {
  await database.query({
    text: "UPDATE user_activation_tokens SET expires_at = NOW() WHERE id = $1;",
    values: [activationTokenId],
  });
}

async function sendEmailToUser(user, activationToken) {
  await email.send({
    from: "Jhonatan Cassante<contato@jhonatancassante.com.br>",
    to: user.email,
    subject: "Ative seu cadastro no site jhonatancassante.com.br",
    text: dedent`Olá ${user.username},

    Clique no link abaixo para ativar seu cadastro no site jhonatancassante.com.br:

    ${webserver.origin}/cadastro/ativar/${activationToken.id}

    Atenciosamente,
    Jhonatan Cassante.`,
  });
}

async function activate(activationTokenId) {
  assertRecordId(activationTokenId, INVALID_TOKEN_ERROR);

  return await database.transaction(async (client) => {
    const tokenResults = await client.query({
      text: `
        UPDATE
          user_activation_tokens
        SET
          used_at = timezone('utc', now()),
          updated_at = timezone('utc', now())
        WHERE
          id = $1
          AND used_at IS NULL
          AND expires_at > NOW()
        RETURNING
          *
      ;`,
      values: [activationTokenId],
    });

    if (tokenResults.rowCount === 0) {
      throw new NotFoundError(INVALID_TOKEN_ERROR);
    }

    const usedToken = tokenResults.rows[0];

    const userResults = await client.query({
      text: `
        SELECT
          *
        FROM
          users
        WHERE
          id = $1
        FOR UPDATE
      ;`,
      values: [usedToken.user_id],
    });

    if (userResults.rowCount === 0) {
      throw new NotFoundError({
        message: "O usuário deste token de ativação não foi encontrado.",
        action: "Faça um novo cadastro.",
      });
    }

    if (!authorization.can(userResults.rows[0], "read:activation_token")) {
      throw new ForbiddenError({
        message: "Você não pode mais utilizar tokens de ativação.",
        action: "Entre em contato com o suporte.",
      });
    }

    await grantInitialAccess(client, usedToken.user_id);

    return usedToken;
  });
}

async function grantInitialAccess(client, userId) {
  await client.query({
    text: `
      UPDATE
        users
      SET
        features = $2,
        role_id = COALESCE(role_id, $3),
        updated_at = timezone('utc', now())
      WHERE
        id = $1
    ;`,
    values: [userId, ESSENTIAL_FEATURES, DEFAULT_ROLE_ID],
  });
}

async function activateUserByUserId(userId) {
  const userToActivate = await user.findOneById(userId);

  if (!authorization.can(userToActivate, "read:activation_token")) {
    throw new ForbiddenError({
      message: "Você não pode mais utilizar tokens de ativação.",
      action: "Entre em contato com o suporte.",
    });
  }

  await grantInitialAccess(database, userId);
  return await user.findOneById(userId);
}

const activation = {
  EXPIRATION_IN_MILLISECONDS,
  create,
  findOneValidById,
  sendEmailToUser,
  removeExpiredSignups,
  expireToken,
  activateUserByUserId,
  activate,
};

export default activation;
