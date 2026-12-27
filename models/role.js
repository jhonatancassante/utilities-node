import { SYSTEM_ROLE_IDS } from "@/configs/features.js";
import database from "@/infra/database.js";
import { ValidationError } from "@/infra/errors.js";
import {
  assertRecordId,
  insertRecord,
  softDeleteRecord,
  translateUniqueViolation,
  updateRecord,
  validateRecordInput,
} from "@/lib/server/record-helpers.js";
import feature from "@/models/feature.js";
import user from "@/models/user.js";

const RULES = {
  name: { type: "string", maxLength: 50 },
  description: { type: "string" },
  features: { type: "string_list" },
};
const NOT_FOUND = {
  message: "O perfil de acesso com o ID informado não foi encontrado.",
  action: "Atualize a lista e tente novamente.",
};

// `users_count`: quantas contas têm o perfil de acesso.
async function findAll() {
  const rolesFound = await runSelectQuery();

  return rolesFound;

  async function runSelectQuery() {
    const results = await database.query({
      text: `
        SELECT
          roles.*,
          (
            SELECT
              COUNT(*)::int
            FROM
              users
            WHERE
              users.role_id = roles.id
          ) AS users_count
        FROM
          roles
        WHERE
          deleted_at IS NULL
        ORDER BY
          LOWER(name)
      ;`,
    });

    return results.rows;
  }
}

async function create(inputValues) {
  const values = await validateInput(inputValues, Object.keys(RULES));
  return translateUniqueViolation(
    insertRecord("roles", values),
    toUniqueViolationError,
  );
}

async function update(id, inputValues, { actorUserId } = {}) {
  assertRecordId(id, NOT_FOUND);
  assertNotSystemRole(id);
  const values = await validateInput(inputValues);

  return translateUniqueViolation(
    database.transaction(async (client) => {
      const removedFeatures = values.features
        ? (await findFeatures(client, id)).filter(
            (name) => !values.features.includes(name),
          )
        : [];
      await assertActorKeepsAccess(client, id, removedFeatures, actorUserId);
      return updateRecord("roles", id, values, NOT_FOUND.message, client);
    }),
    toUniqueViolationError,
  );
}

// Quem tinha o perfil de acesso fica sem perfil de acesso e mantém as features avulsas.
async function deleteRole(id, { actorUserId } = {}) {
  assertRecordId(id, NOT_FOUND);
  assertNotSystemRole(id);

  return database.transaction(async (client) => {
    await user.lockPermissionChanges(client);
    const removedFeatures = await findFeatures(client, id);
    await assertActorKeepsAccess(client, id, removedFeatures, actorUserId);
    await runUpdateQuery(client, id);
    return softDeleteRecord("roles", id, NOT_FOUND.message, client);
  });

  async function runUpdateQuery(client, id) {
    await client.query({
      text: `
        UPDATE
          users
        SET
          role_id = NULL,
          updated_at = timezone('utc', now())
        WHERE
          role_id = $1
      ;`,
      values: [id],
    });
  }
}

// Vazio quando o perfil de acesso não existe: a escrita logo em seguida responde 404.
async function findFeatures(client, id) {
  const features = await runSelectQuery(client, id);

  return features;

  async function runSelectQuery(client, id) {
    const results = await client.query({
      text: `
        SELECT
          features
        FROM
          roles
        WHERE
          id = $1
          AND deleted_at IS NULL
      ;`,
      values: [id],
    });

    return results.rows[0]?.features ?? [];
  }
}

// Quem altera ou exclui o próprio perfil de acesso não pode ficar sem uma feature que não
// poderia retirar de si mesmo.
async function assertActorKeepsAccess(
  client,
  id,
  removedFeatures,
  actorUserId,
) {
  const actorWithRole = await runSelectQuery(client, id, actorUserId);

  if (actorWithRole) {
    await user.assertSelfRemovable(
      client,
      removedFeatures.filter((name) => !actorWithRole.features.includes(name)),
    );
  }

  async function runSelectQuery(client, id, actorUserId) {
    const results = await client.query({
      text: `
        SELECT
          features
        FROM
          users
        WHERE
          id = $1
          AND role_id = $2
      ;`,
      values: [actorUserId, id],
    });

    return results.rows[0];
  }
}

function assertNotSystemRole(id) {
  if (SYSTEM_ROLE_IDS.includes(id.toLowerCase())) {
    throw new ValidationError({
      message:
        "Este perfil de acesso é do sistema e não pode ser alterado nem excluído.",
      action: "Crie outro perfil de acesso com as features desejadas.",
    });
  }
}

async function validateInput(inputValues, requiredFields = []) {
  const values = validateRecordInput(inputValues, {
    rules: RULES,
    requiredFields,
    objectError: {
      message: "Os dados do perfil de acesso devem ser enviados em um objeto.",
      action: "Envie um objeto com os campos do perfil de acesso.",
    },
    missingAction: "Informe nome, descrição e features do perfil de acesso.",
  });
  if (values.features) {
    values.features = await feature.resolveSelection(values.features);
  }
  return values;
}

function toUniqueViolationError() {
  return new ValidationError({
    message: "Já existe um perfil de acesso com este nome.",
    action: "Escolha outro nome para o perfil de acesso.",
  });
}

const role = { findAll, create, update, delete: deleteRole };

export default role;
