import { ADMIN_LEVEL, SYSTEM_ROLE_IDS } from "@/configs/features.js";
import database from "@/infra/database.js";
import {
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from "@/infra/errors.js";
import {
  assertRecordId,
  insertRecord,
  softDeleteRecord,
  translateUniqueViolation,
  updateRecord,
  validateRecordInput,
} from "@/lib/server/record-helpers.js";
import authorization from "@/models/authorization.js";
import feature from "@/models/feature.js";
import user from "@/models/user.js";

const RULES = {
  name: { type: "string", maxLength: 50 },
  description: { type: "string" },
  features: { type: "string_list" },
  level: { type: "integer", min: 1, max: ADMIN_LEVEL - 1 },
  can_edit_same_level: { type: "boolean" },
};
const REQUIRED_FIELDS = ["name", "description", "features", "level"];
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

async function create(inputValues, { actorUserId }) {
  const values = await validateInput(inputValues, REQUIRED_FIELDS);

  return translateUniqueViolation(
    database.transaction(async (client) => {
      await user.lockPermissionChanges(client);
      const actor = await user.findActor(client, actorUserId);
      assertOutranks(actor, values.level);
      authorization.assertCanGrantFeatures(actor, values.features);

      return insertRecord("roles", values, client);
    }),
    toUniqueViolationError,
  );
}

async function update(id, inputValues, { actorUserId }) {
  assertRecordId(id, NOT_FOUND);
  assertNotSystemRole(id);
  const values = await validateInput(inputValues);

  return translateUniqueViolation(
    database.transaction(async (client) => {
      await user.lockPermissionChanges(client);
      const actor = await user.findActor(client, actorUserId);
      const currentRole = await findOneById(client, id);
      const nextRole = { ...currentRole, ...values };
      assertOutranks(actor, currentRole.level);
      assertOutranks(actor, nextRole.level);

      // Com mais alcance, as features que o perfil de acesso já tinha passam a valer mais.
      const gainsReach =
        nextRole.level > currentRole.level ||
        (nextRole.can_edit_same_level && !currentRole.can_edit_same_level);
      authorization.assertCanGrantFeatures(
        actor,
        nextRole.features.filter(
          (name) => gainsReach || !currentRole.features.includes(name),
        ),
      );

      return updateRecord("roles", id, values, NOT_FOUND.message, client);
    }),
    toUniqueViolationError,
  );
}

// Quem tinha o perfil de acesso fica sem perfil de acesso e mantém as features avulsas.
async function deleteRole(id, { actorUserId }) {
  assertRecordId(id, NOT_FOUND);
  assertNotSystemRole(id);

  return database.transaction(async (client) => {
    await user.lockPermissionChanges(client);
    const actor = await user.findActor(client, actorUserId);
    assertOutranks(actor, (await findOneById(client, id)).level);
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

async function findOneById(client, id) {
  const roleFound = await runSelectQuery(client, id);

  return roleFound;

  async function runSelectQuery(client, id) {
    const results = await client.query({
      text: `
        SELECT
          *
        FROM
          roles
        WHERE
          id = $1
          AND deleted_at IS NULL
      ;`,
      values: [id],
    });

    if (results.rowCount === 0) {
      throw new NotFoundError(NOT_FOUND);
    }

    return results.rows[0];
  }
}

// O próprio perfil de acesso tem o nível de quem o altera: ninguém mexe no seu.
function assertOutranks(actor, level) {
  if (!authorization.outranks(actor, level)) {
    throw new ForbiddenError({
      message:
        "Você só pode criar, alterar ou excluir perfis de acesso de nível menor que o seu.",
      action: "Escolha um perfil de acesso ou um nível menor.",
    });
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
    missingAction:
      "Informe nome, descrição, features e nível do perfil de acesso.",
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
