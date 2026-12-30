import dedent from "dedent";

import email from "@/infra/email.ts";
import database, { type DatabaseClient } from "@/infra/database.ts";
import webserver from "@/infra/webserver.ts";
import { DEFAULT_ROLE_ID, ESSENTIAL_FEATURES } from "@/configs/features.ts";
import { NotFoundError, ForbiddenError } from "@/infra/errors.ts";
import { assertRecordId } from "@/lib/server/record-helpers.ts";
import user, { type UserRow } from "@/models/user.ts";
import authorization from "@/models/authorization.ts";

type ActivationToken = {
  id: string;
  used_at: Date | null;
  user_id: string;
  expires_at: Date;
  created_at: Date;
  updated_at: Date;
};

const INVALID_TOKEN_ERROR = {
  message:
    "O token de ativação utilizado não foi encontrado no sistema ou expirou.",
  action: "Faça um novo cadastro.",
};

const EXPIRATION_IN_MILLISECONDS = 15 * 60 * 1000; // 15 minutos

async function create(userId: string) {
  const expiresAt = new Date(Date.now() + EXPIRATION_IN_MILLISECONDS);

  const newToken = await runInsertQuery(userId, expiresAt);
  return newToken;

  async function runInsertQuery(userId: string, expiresAt: Date) {
    const results = await database.query<ActivationToken>({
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

    return results.rows[0]!;
  }
}

async function findOneValidById(id: unknown) {
  assertRecordId(id, INVALID_TOKEN_ERROR);

  const tokenFound = await runSelectQuery(id);

  return tokenFound;

  async function runSelectQuery(id: string) {
    const results = await database.query<ActivationToken>({
      text: `
        SELECT
          *
        FROM
          user_activation_tokens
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

    return results.rows[0]!;
  }
}

// Libera o e-mail e o nome de usuário de cadastros que nunca foram ativados e
// cujo link já venceu ou nem chegou a ser criado. Quem já recebeu um perfil de acesso
// fica: pode ser o último Administrador geral. Devolve as contas removidas (para
// apagar as fotos).
async function removeExpiredSignups({
  username,
  email,
}: {
  username: string;
  email: string;
}) {
  const removedUsers = await runDeleteQuery(username.trim(), email.trim());

  return removedUsers;

  async function runDeleteQuery(username: string, email: string) {
    const results = await database.query<
      Pick<UserRow, "id" | "profile_photo_public_id">
    >({
      text: `
        DELETE FROM
          users
        WHERE
          (
            LOWER(username) = LOWER($1)
            OR LOWER(email) = LOWER($2)
          )
          AND features = ARRAY['read:activation_token']::varchar[]
          AND role_id IS NULL
          AND banned_at IS NULL
          AND (
            created_at < NOW() - interval '15 minutes'
            OR EXISTS (
              SELECT
                1
              FROM
                user_activation_tokens
              WHERE
                user_id = users.id
            )
          )
          AND NOT EXISTS (
            SELECT
              1
            FROM
              user_activation_tokens
            WHERE
              user_id = users.id
              AND (
                used_at IS NOT NULL
                OR expires_at > NOW()
              )
          )
        RETURNING
          id,
          profile_photo_public_id
      ;`,
      values: [username, email],
    });

    return results.rows;
  }
}

// Sem o e-mail a conta não poderia ser ativada: vence o link na hora, para o
// próximo cadastro com os mesmos dados ser aceito.
async function expireToken(activationTokenId: string) {
  await runUpdateQuery(activationTokenId);

  async function runUpdateQuery(activationTokenId: string) {
    await database.query({
      text: `
        UPDATE
          user_activation_tokens
        SET
          expires_at = NOW(),
          updated_at = timezone('utc', now())
        WHERE
          id = $1
      ;`,
      values: [activationTokenId],
    });
  }
}

async function sendEmailToUser(
  user: UserRow,
  activationToken: ActivationToken,
) {
  await email.send({
    from: "Jhonatan Cassante<contato@jhonatancassante.com.br>",
    to: user.email,
    subject: "Ative seu cadastro no site jhonatancassante.com.br",
    text: dedent`Olá ${user.username},

    Clique no link abaixo para ativar seu cadastro no site jhonatancassante.com.br:

    ${webserver.origin}/signup/activate/${activationToken.id}

    Atenciosamente,
    Jhonatan Cassante.`,
  });
}

async function activate(activationTokenId: unknown) {
  assertRecordId(activationTokenId, INVALID_TOKEN_ERROR);

  return await database.transaction(async (client) => {
    const usedToken = await runUpdateQuery(client, activationTokenId);
    const userToActivate = await runSelectQuery(client, usedToken.user_id);

    // Esta feature é sempre avulsa: o cargo não entra na conta.
    if (!authorization.can(userToActivate, "read:activation_token")) {
      throw new ForbiddenError({
        message: "Você não pode mais utilizar tokens de ativação.",
        action: "Entre em contato com o suporte.",
      });
    }

    await grantInitialAccess(
      client,
      userToActivate.id,
      userToActivate.features,
    );

    return usedToken;
  });

  async function runUpdateQuery(
    client: DatabaseClient,
    activationTokenId: string,
  ) {
    const results = await client.query<ActivationToken>({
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

    if (results.rowCount === 0) {
      throw new NotFoundError(INVALID_TOKEN_ERROR);
    }

    return results.rows[0]!;
  }

  async function runSelectQuery(client: DatabaseClient, userId: string) {
    const results = await client.query<UserRow>({
      text: `
        SELECT
          *
        FROM
          users
        WHERE
          id = $1
        FOR UPDATE
      ;`,
      values: [userId],
    });

    if (results.rowCount === 0) {
      throw new NotFoundError({
        message: "O usuário deste token de ativação não foi encontrado.",
        action: "Faça um novo cadastro.",
      });
    }

    return results.rows[0]!;
  }
}

async function grantInitialAccess(
  client: DatabaseClient,
  userId: string,
  standaloneFeatures: string[],
) {
  // As avulsas dadas antes da ativação continuam; só a da ativação sai.
  const features = [
    ...new Set([...ESSENTIAL_FEATURES, ...standaloneFeatures]),
  ].filter((feature) => feature !== "read:activation_token");

  await runUpdateQuery(client, userId, features);

  async function runUpdateQuery(
    client: DatabaseClient,
    userId: string,
    features: string[],
  ) {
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
      values: [userId, features, DEFAULT_ROLE_ID],
    });
  }
}

async function activateUserByUserId(userId: string) {
  const userToActivate = await user.findOneById(userId);

  if (!authorization.can(userToActivate, "read:activation_token")) {
    throw new ForbiddenError({
      message: "Você não pode mais utilizar tokens de ativação.",
      action: "Entre em contato com o suporte.",
    });
  }

  await grantInitialAccess(
    database,
    userId,
    userToActivate.standalone_features,
  );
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
