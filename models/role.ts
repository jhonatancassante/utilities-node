import { ADMIN_LEVEL, SYSTEM_ROLE_IDS } from "@/configs/features.ts";
import database, { type DatabaseClient } from "@/infra/database.ts";
import {
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from "@/infra/errors.ts";
import {
  assertRecordId,
  type FieldRule,
  insertRecord,
  softDeleteRecord,
  translateUniqueViolation,
  updateRecord,
  validateRecordInput,
} from "@/lib/server/record-helpers.ts";
import authorization from "@/models/authorization.ts";
import feature from "@/models/feature.ts";
import user, { type User } from "@/models/user.ts";

export type Role = {
  id: string;
  name: string;
  description: string;
  features: string[];
  level: number;
  can_edit_same_level: boolean;
  deleted_at: Date | null;
  created_at: Date;
  updated_at: Date;
};

type RoleValues = Pick<
  Role,
  "name" | "description" | "features" | "level" | "can_edit_same_level"
>;

const RULES: Record<string, FieldRule> = {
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
    const results = await database.query<Role & { users_count: number }>({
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

async function create(
  inputValues: unknown,
  { actorUserId }: { actorUserId: string },
) {
  // `REQUIRED_FIELDS` garante os campos sem valor padrão no banco.
  const values = (await validateInput(
    inputValues,
    REQUIRED_FIELDS,
  )) as RoleValues;

  return translateUniqueViolation(
    database.transaction(async (client) => {
      await user.lockPermissionChanges(client);
      const actor = await user.findActor(client, actorUserId);
      assertOutranks(actor, values.level);
      authorization.assertCanGrantFeatures(actor, values.features);

      return insertRecord<Role>("roles", values, client);
    }),
    toUniqueViolationError,
  );
}

async function update(
  id: unknown,
  inputValues: unknown,
  { actorUserId }: { actorUserId: string },
) {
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

      return updateRecord<Role>("roles", id, values, NOT_FOUND.message, client);
    }),
    toUniqueViolationError,
  );
}

// Quem tinha o perfil de acesso fica sem perfil de acesso e mantém as features avulsas.
async function deleteRole(
  id: unknown,
  { actorUserId }: { actorUserId: string },
) {
  assertRecordId(id, NOT_FOUND);
  assertNotSystemRole(id);

  return database.transaction(async (client) => {
    await user.lockPermissionChanges(client);
    const actor = await user.findActor(client, actorUserId);
    assertOutranks(actor, (await findOneById(client, id)).level);
    await runUpdateQuery(client, id);
    return softDeleteRecord<Role>("roles", id, NOT_FOUND.message, client);
  });

  async function runUpdateQuery(client: DatabaseClient, id: string) {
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

async function findOneById(client: DatabaseClient, id: string) {
  const roleFound = await runSelectQuery(client, id);

  return roleFound;

  async function runSelectQuery(client: DatabaseClient, id: string) {
    const results = await client.query<Role>({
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

    return results.rows[0]!;
  }
}

// O próprio perfil de acesso tem o nível de quem o altera: ninguém mexe no seu.
function assertOutranks(actor: User, level: number) {
  if (!authorization.outranks(actor, level)) {
    throw new ForbiddenError({
      message:
        "Você só pode criar, alterar ou excluir perfis de acesso de nível menor que o seu.",
      action: "Escolha um perfil de acesso ou um nível menor.",
    });
  }
}

function assertNotSystemRole(id: string) {
  if (SYSTEM_ROLE_IDS.includes(id.toLowerCase())) {
    throw new ValidationError({
      message:
        "Este perfil de acesso é do sistema e não pode ser alterado nem excluído.",
      action: "Crie outro perfil de acesso com as features desejadas.",
    });
  }
}

async function validateInput(
  inputValues: unknown,
  requiredFields: string[] = [],
) {
  const values: Partial<RoleValues> = validateRecordInput(inputValues, {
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
