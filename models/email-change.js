import { randomUUID } from "node:crypto";

import dedent from "dedent";

import email from "@/infra/email.js";
import database from "@/infra/database.js";
import webserver from "@/infra/webserver.js";
import { NotFoundError } from "@/infra/errors.js";
import {
  assertRecordId,
  translateUniqueViolation,
} from "@/lib/server/record-helpers.js";
import session from "@/models/session.js";
import user from "@/models/user.js";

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
async function sendLink(targetUser, newEmail) {
  const tokenId = randomUUID();

  await email.send({
    from: "Jhonatan Cassante<contato@jhonatancassante.com.br>",
    to: newEmail,
    subject: "Confirme seu novo e-mail no site jhonatancassante.com.br",
    text: dedent`Olá ${targetUser.username},

    Clique no link abaixo para confirmar este endereço como o novo e-mail da sua conta (válido por 30 minutos):

    ${webserver.origin}/perfil/confirmar-email/${tokenId}

    Se você não fez esse pedido, ignore este e-mail.

    Atenciosamente,
    Jhonatan Cassante.`,
  });

  return tokenId;
}

async function save(tokenId, userId, newEmail) {
  await database.transaction(async (client) => {
    // A chave estrangeira trava a conta ao gravar o link. Travar antes evita um
    // impasse com quem bane ou troca a senha, que trava a conta e depois os links.
    await client.query({
      text: "SELECT id FROM users WHERE id = $1 FOR KEY SHARE;",
      values: [userId],
    });
    // Só o link mais recente continua valendo.
    await client.query({
      text: "DELETE FROM user_email_change_tokens WHERE user_id = $1;",
      values: [userId],
    });
    await client.query({
      text: `
        INSERT INTO user_email_change_tokens (id, user_id, new_email, expires_at)
        VALUES ($1, $2, $3, $4)
      ;`,
      values: [
        tokenId,
        userId,
        newEmail,
        new Date(Date.now() + EXPIRATION_IN_MILLISECONDS),
      ],
    });
  });
}

async function confirm(tokenId) {
  assertRecordId(tokenId, INVALID_TOKEN_ERROR);

  return translateUniqueViolation(
    database.transaction(async (client) => {
      const tokenResults = await client.query({
        text: `
          DELETE FROM user_email_change_tokens
          WHERE id = $1 AND expires_at > NOW()
          RETURNING *
        ;`,
        values: [tokenId],
      });

      if (tokenResults.rowCount === 0) {
        throw new NotFoundError(INVALID_TOKEN_ERROR);
      }

      const token = tokenResults.rows[0];
      await client.query({
        text: `
          UPDATE users
          SET email = $2, updated_at = timezone('utc', now())
          WHERE id = $1
        ;`,
        values: [token.user_id, token.new_email],
      });
      await session.cancelPendingLinks(token.user_id, client);

      return token;
    }),
    user.toUniqueViolationError,
  );
}

const emailChange = { EXPIRATION_IN_MILLISECONDS, sendLink, save, confirm };

export default emailChange;
