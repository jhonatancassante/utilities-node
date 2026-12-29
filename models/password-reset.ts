import dedent from "dedent";

import email from "@/infra/email.js";
import database from "@/infra/database.js";
import webserver from "@/infra/webserver.js";
import { NotFoundError } from "@/infra/errors.js";
import { assertRecordId } from "@/lib/server/record-helpers.js";
import authorization from "@/models/authorization.js";
import session from "@/models/session.js";
import user from "@/models/user.js";

const EXPIRATION_IN_MILLISECONDS = 30 * 60 * 1000; // 30 minutos
const RESEND_INTERVAL_IN_MILLISECONDS = 60 * 1000; // 1 minuto

const INVALID_TOKEN_ERROR = {
  message:
    "O link de recuperação de senha não foi encontrado no sistema, já foi utilizado ou expirou.",
  action: "Solicite um novo link de recuperação de senha.",
};

async function create(userId) {
  const expiresAt = new Date(Date.now() + EXPIRATION_IN_MILLISECONDS);

  return await database.transaction(async (client) => {
    await runSelectQuery(client, userId);
    // Só o link mais recente continua valendo.
    await runUpdateQuery(client, userId);
    const newToken = await runInsertQuery(client, userId, expiresAt);

    return newToken;
  });

  // A chave estrangeira trava a conta ao gravar o link. Travar antes evita um
  // impasse com quem bane ou troca a senha, que trava a conta e depois os links.
  async function runSelectQuery(client, userId) {
    await client.query({
      text: `
        SELECT
          id
        FROM
          users
        WHERE
          id = $1
        FOR KEY SHARE
      ;`,
      values: [userId],
    });
  }

  async function runUpdateQuery(client, userId) {
    await client.query({
      text: `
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

  async function runInsertQuery(client, userId, expiresAt) {
    const results = await client.query({
      text: `
        INSERT INTO
          user_password_reset_tokens (user_id, expires_at)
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

  const tokenFound = await runSelectQuery(id);

  return tokenFound;

  async function runSelectQuery(id) {
    const results = await database.query({
      text: `
        SELECT
          *
        FROM
          user_password_reset_tokens
        WHERE
          id = $1
          AND expires_at > NOW()
          AND used_at IS NULL
        LIMIT
          1
      ;`,
      values: [id],
    });

    if (results.rowCount === 0) {
      throw new NotFoundError(INVALID_TOKEN_ERROR);
    }

    return results.rows[0];
  }
}

async function hasRecentToken(userId) {
  const createdAfter = new Date(Date.now() - RESEND_INTERVAL_IN_MILLISECONDS);
  const recentTokens = await runSelectQuery(userId, createdAfter);

  return recentTokens.length > 0;

  async function runSelectQuery(userId, createdAfter) {
    const results = await database.query({
      text: `
        SELECT
          id
        FROM
          user_password_reset_tokens
        WHERE
          user_id = $1
          AND created_at > $2
        LIMIT
          1
      ;`,
      values: [userId, createdAfter],
    });

    return results.rows;
  }
}

async function sendEmailToUser(userToNotify, passwordResetToken) {
  await email.send({
    from: "Jhonatan Cassante<contato@jhonatancassante.com.br>",
    to: userToNotify.email,
    subject: "Recupere sua senha no site jhonatancassante.com.br",
    text: dedent`Olá ${userToNotify.username},

    Recebemos um pedido para redefinir a senha da sua conta no site jhonatancassante.com.br.
    Clique no link abaixo para escolher uma nova senha (válido por 30 minutos):

    ${webserver.origin}/login/recover/${passwordResetToken.id}

    Se você não fez esse pedido, ignore este e-mail: sua senha continua a mesma.

    Atenciosamente,
    Jhonatan Cassante.`,
  });
}

// Envia o link somente para contas existentes e ativas. Quem chama não deve
// revelar se o e-mail existe: a resposta da API é sempre a mesma.
async function requestByEmail(providedEmail) {
  let foundUser;

  try {
    foundUser = await user.findOneByEmail(providedEmail.trim());
  } catch (error) {
    if (error instanceof NotFoundError) {
      return null;
    }
    throw error;
  }

  if (
    foundUser.deleted_at ||
    !authorization.can(foundUser, "create:session") ||
    (await hasRecentToken(foundUser.id))
  ) {
    return null;
  }

  const passwordResetToken = await create(foundUser.id);
  // Um erro aqui só aconteceria com contas existentes e as revelaria.
  try {
    await sendEmailToUser(foundUser, passwordResetToken);
  } catch (error) {
    console.error(error);
  }

  return passwordResetToken;
}

// Consome o token, grava a senha e encerra as sessões na mesma transação.
// Se a senha for inválida, tudo é desfeito e o link continua utilizável.
async function resetPassword(tokenId, newPassword) {
  assertRecordId(tokenId, INVALID_TOKEN_ERROR);

  return await database.transaction(async (client) => {
    await runSelectQuery(client, tokenId);
    const usedToken = await runUpdateQuery(client, tokenId);

    await user.setPassword(usedToken.user_id, newPassword, client);
    await session.expireAllByUserId(usedToken.user_id, client);

    return usedToken;
  });

  // Trava a conta antes do link, na mesma ordem de quem bane, suspende ou troca a
  // senha: na ordem inversa, um esperaria o outro.
  async function runSelectQuery(client, tokenId) {
    await client.query({
      text: `
        SELECT
          users.id
        FROM
          users
          INNER JOIN user_password_reset_tokens ON user_password_reset_tokens.user_id = users.id
        WHERE
          user_password_reset_tokens.id = $1
        FOR UPDATE OF
          users
      ;`,
      values: [tokenId],
    });
  }

  async function runUpdateQuery(client, tokenId) {
    const results = await client.query({
      text: `
        UPDATE
          user_password_reset_tokens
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
      values: [tokenId],
    });

    if (results.rowCount === 0) {
      throw new NotFoundError(INVALID_TOKEN_ERROR);
    }

    return results.rows[0];
  }
}

const passwordReset = {
  EXPIRATION_IN_MILLISECONDS,
  RESEND_INTERVAL_IN_MILLISECONDS,
  create,
  findOneValidById,
  requestByEmail,
  resetPassword,
};

export default passwordReset;
