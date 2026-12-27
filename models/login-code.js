import { randomInt, randomUUID } from "node:crypto";

import dedent from "dedent";

import email from "@/infra/email.js";
import database from "@/infra/database.js";
import { NotFoundError, ValidationError } from "@/infra/errors.js";
import { LOGIN_CODE_LENGTH } from "@/configs/login-code.js";
import { assertRecordId } from "@/lib/server/record-helpers.js";
import password from "@/models/password.js";
import rateLimit from "@/models/rate-limit.js";

const EXPIRATION_IN_MILLISECONDS = 10 * 60 * 1000; // 10 minutos
const MAX_ATTEMPTS = 5;

const INVALID_CODE_ERROR = {
  message: "O código de acesso expirou ou não vale mais.",
  action: "Peça outro código para continuar.",
};

// O banco guarda só o resumo com o pepper: sem ele, os 1 milhão de códigos
// possíveis seriam testados em instantes por quem lesse a tabela.
function hashCode(id, code) {
  return password.injectPepper(`${id}:${code}`);
}

// Troca o código anterior do usuário por um novo e envia por e-mail. Quem chama
// já conferiu a senha.
async function send(user) {
  // Por conta, e não por IP: limita os palpites de quem descobriu a senha.
  await rateLimit.consume(`login-code:${user.id}`, {
    limit: 10,
    windowInSeconds: 60 * 60,
  });

  const code = String(randomInt(10 ** LOGIN_CODE_LENGTH)).padStart(
    LOGIN_CODE_LENGTH,
    "0",
  );
  const loginCode = await save(user.id, code);

  await email.send({
    from: "Jhonatan Cassante<contato@jhonatancassante.com.br>",
    to: user.email,
    subject: "Seu código de acesso ao site jhonatancassante.com.br",
    text: dedent`Olá ${user.username},

    Use o código abaixo para entrar na sua conta (válido por 10 minutos):

    ${code}

    Não informe este código a ninguém. Se você não tentou entrar, alguém sabe a sua senha: troque-a o quanto antes.

    Atenciosamente,
    Jhonatan Cassante.`,
  });

  return loginCode;
}

async function save(userId, code) {
  const id = randomUUID();
  const expiresAt = new Date(Date.now() + EXPIRATION_IN_MILLISECONDS);

  const newLoginCode = await runInsertQuery(
    userId,
    id,
    hashCode(id, code),
    expiresAt,
  );

  return newLoginCode;

  async function runInsertQuery(userId, id, codeHash, expiresAt) {
    const results = await database.query({
      text: `
        INSERT INTO
          login_codes (user_id, id, code_hash, expires_at)
        VALUES
          ($1, $2, $3, $4)
        ON CONFLICT (user_id) DO UPDATE
        SET
          id = EXCLUDED.id,
          code_hash = EXCLUDED.code_hash,
          expires_at = EXCLUDED.expires_at,
          attempts = 0
        RETURNING
          id,
          expires_at
      ;`,
      values: [userId, id, codeHash, expiresAt],
    });

    return results.rows[0];
  }
}

// Confere o código e o consome. Devolve o ID do usuário que pode entrar.
async function consume(id, code) {
  assertRecordId(id, INVALID_CODE_ERROR);

  // A tentativa é contada antes da comparação: pedidos simultâneos não passam
  // do limite.
  const { code_hash: codeHash, attempts } = await runUpdateQuery(id);

  if (hashCode(id, code) !== codeHash) {
    const remaining = MAX_ATTEMPTS - attempts;

    throw new ValidationError({
      message: "Código incorreto.",
      action: remaining
        ? `Confira o e-mail e tente novamente. Tentativas restantes: ${remaining}.`
        : INVALID_CODE_ERROR.action,
    });
  }

  const consumedCode = await runDeleteQuery(id);

  return consumedCode.user_id;

  async function runUpdateQuery(id) {
    const results = await database.query({
      text: `
        UPDATE
          login_codes
        SET
          attempts = attempts + 1
        WHERE
          id = $1
          AND expires_at > NOW()
          AND attempts < $2
        RETURNING
          code_hash,
          attempts
      ;`,
      values: [id, MAX_ATTEMPTS],
    });

    if (results.rowCount === 0) {
      throw new NotFoundError(INVALID_CODE_ERROR);
    }

    return results.rows[0];
  }

  async function runDeleteQuery(id) {
    const results = await database.query({
      text: `
        DELETE FROM
          login_codes
        WHERE
          id = $1
        RETURNING
          user_id
      ;`,
      values: [id],
    });

    if (results.rowCount === 0) {
      throw new NotFoundError(INVALID_CODE_ERROR);
    }

    return results.rows[0];
  }
}

const loginCode = { EXPIRATION_IN_MILLISECONDS, MAX_ATTEMPTS, send, consume };

export default loginCode;
