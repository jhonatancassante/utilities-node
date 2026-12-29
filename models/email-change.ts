import { randomUUID } from "node:crypto";

import dedent from "dedent";

import email from "@/infra/email.ts";
import database, { type DatabaseClient } from "@/infra/database.ts";
import webserver from "@/infra/webserver.ts";
import { NotFoundError } from "@/infra/errors.ts";
import {
  assertRecordId,
  translateUniqueViolation,
} from "@/lib/server/record-helpers.ts";
import session from "@/models/session.ts";
import user, { type UserRow } from "@/models/user.ts";

type EmailChangeToken = {
  id: string;
  user_id: string;
  new_email: string;
  expires_at: Date;
  created_at: Date;
};

const EXPIRATION_IN_MILLISECONDS = 30 * 60 * 1000; // 30 minutos

const INVALID_TOKEN_ERROR = {
  message:
    "O link de confirmação de e-mail não foi encontrado no sistema, já foi utilizado ou expirou.",
  action: "Altere o e-mail novamente no seu perfil para receber outro link.",
};

// O e-mail da conta só muda depois que o novo endereço é confirmado: assim um
// endereço errado (ou de outra pessoa) nunca assume a conta.
//
// O envio vem separado da gravação (`save`), que é o que faz o link valer: assim
// uma falha no envio acontece antes de qualquer alteração na conta.
async function sendLink(targetUser: UserRow, newEmail: string) {
  const tokenId = randomUUID();

  await email.send({
    from: "Jhonatan Cassante<contato@jhonatancassante.com.br>",
    to: newEmail,
    subject: "Confirme seu novo e-mail no site jhonatancassante.com.br",
    text: dedent`Olá ${targetUser.username},

    Clique no link abaixo para confirmar este endereço como o novo e-mail da sua conta (válido por 30 minutos):

    ${webserver.origin}/profile/confirm-email/${tokenId}

    Se você não fez esse pedido, ignore este e-mail.

    Atenciosamente,
    Jhonatan Cassante.`,
  });

  return tokenId;
}

async function save(tokenId: string, userId: string, newEmail: string) {
  const expiresAt = new Date(Date.now() + EXPIRATION_IN_MILLISECONDS);

  await database.transaction(async (client) => {
    await runSelectQuery(client, userId);
    // Só o link mais recente continua valendo.
    await runDeleteQuery(client, userId);
    await runInsertQuery(client, tokenId, userId, newEmail, expiresAt);
  });

  // A chave estrangeira trava a conta ao gravar o link. Travar antes evita um
  // impasse com quem bane ou troca a senha, que trava a conta e depois os links.
  async function runSelectQuery(client: DatabaseClient, userId: string) {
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

  async function runDeleteQuery(client: DatabaseClient, userId: string) {
    await client.query({
      text: `
        DELETE FROM
          user_email_change_tokens
        WHERE
          user_id = $1
      ;`,
      values: [userId],
    });
  }

  async function runInsertQuery(
    client: DatabaseClient,
    tokenId: string,
    userId: string,
    newEmail: string,
    expiresAt: Date,
  ) {
    await client.query({
      text: `
        INSERT INTO
          user_email_change_tokens (id, user_id, new_email, expires_at)
        VALUES
          ($1, $2, $3, $4)
      ;`,
      values: [tokenId, userId, newEmail, expiresAt],
    });
  }
}

async function confirm(tokenId: unknown) {
  assertRecordId(tokenId, INVALID_TOKEN_ERROR);

  return translateUniqueViolation(
    database.transaction(async (client) => {
      await runSelectQuery(client, tokenId);
      const usedToken = await runDeleteQuery(client, tokenId);

      await runUpdateQuery(client, usedToken.user_id, usedToken.new_email);
      await session.cancelPendingLinks(usedToken.user_id, client);

      return usedToken;
    }),
    user.toUniqueViolationError,
  );

  // Trava a conta antes do link, na mesma ordem de quem bane, suspende ou troca a
  // senha: na ordem inversa, um esperaria o outro.
  async function runSelectQuery(client: DatabaseClient, tokenId: string) {
    await client.query({
      text: `
        SELECT
          users.id
        FROM
          users
          INNER JOIN user_email_change_tokens ON user_email_change_tokens.user_id = users.id
        WHERE
          user_email_change_tokens.id = $1
        FOR UPDATE OF
          users
      ;`,
      values: [tokenId],
    });
  }

  async function runDeleteQuery(client: DatabaseClient, tokenId: string) {
    const results = await client.query<EmailChangeToken>({
      text: `
        DELETE FROM
          user_email_change_tokens
        WHERE
          id = $1
          AND expires_at > NOW()
        RETURNING
          *
      ;`,
      values: [tokenId],
    });

    if (results.rowCount === 0) {
      throw new NotFoundError(INVALID_TOKEN_ERROR);
    }

    return results.rows[0]!;
  }

  async function runUpdateQuery(
    client: DatabaseClient,
    userId: string,
    newEmail: string,
  ) {
    await client.query({
      text: `
        UPDATE
          users
        SET
          email = $2,
          updated_at = timezone('utc', now())
        WHERE
          id = $1
      ;`,
      values: [userId, newEmail],
    });
  }
}

const emailChange = { EXPIRATION_IN_MILLISECONDS, sendLink, save, confirm };

export default emailChange;
