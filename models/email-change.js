import dedent from "dedent";

import email from "@/infra/email.js";
import database from "@/infra/database.js";
import webserver from "@/infra/webserver.js";
import { NotFoundError } from "@/infra/errors.js";
import {
  assertRecordId,
  translateUniqueViolation,
} from "@/lib/server/record-helpers.js";
import user from "@/models/user.js";

const EXPIRATION_IN_MILLISECONDS = 30 * 60 * 1000; // 30 minutos

const INVALID_TOKEN_ERROR = {
  message:
    "O link de confirmação de e-mail não foi encontrado no sistema, já foi utilizado ou expirou.",
  action: "Altere o e-mail novamente no seu perfil para receber outro link.",
};

// O e-mail da conta só muda depois que o novo endereço é confirmado: assim um
// endereço errado (ou de outra pessoa) nunca assume a conta.
async function request(targetUser, newEmail) {
  const token = await database.transaction(async (client) => {
    // Só o link mais recente continua valendo.
    await client.query({
      text: "DELETE FROM user_email_change_tokens WHERE user_id = $1;",
      values: [targetUser.id],
    });

    const results = await client.query({
      text: `
        INSERT INTO user_email_change_tokens (user_id, new_email, expires_at)
        VALUES ($1, $2, $3)
        RETURNING *
      ;`,
      values: [
        targetUser.id,
        newEmail,
        new Date(Date.now() + EXPIRATION_IN_MILLISECONDS),
      ],
    });

    return results.rows[0];
  });

  await email.send({
    from: "Jhonatan Cassante<contato@jhonatancassante.com.br>",
    to: newEmail,
    subject: "Confirme seu novo e-mail no site jhonatancassante.com.br",
    text: dedent`Olá ${targetUser.username},

    Clique no link abaixo para confirmar este endereço como o novo e-mail da sua conta (válido por 30 minutos):

    ${webserver.origin}/perfil/confirmar-email/${token.id}

    Se você não fez esse pedido, ignore este e-mail.

    Atenciosamente,
    Jhonatan Cassante.`,
  });

  return token;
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

      return token;
    }),
    user.toUniqueViolationError,
  );
}

const emailChange = { EXPIRATION_IN_MILLISECONDS, request, confirm };

export default emailChange;
