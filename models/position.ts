import database, { type DatabaseClient } from "@/infra/database.ts";
import { ValidationError } from "@/infra/errors.ts";
import {
  type FieldRule,
  findRecordById,
  insertRecord,
  softDeleteMany,
  softDeleteRecord,
  translateUniqueViolation,
  updateRecord,
  validateRecordInput,
} from "@/lib/server/record-helpers.ts";

const NOT_FOUND_MESSAGE = "O cargo informado não foi encontrado.";

export type Position = {
  id: string;
  name: string;
  deleted_at: Date | null;
  created_at: Date;
  updated_at: Date;
};

const RULES: Record<string, FieldRule> = {
  name: { type: "string", maxLength: 60 },
};

async function create(inputValues: unknown) {
  const position = validateInput(inputValues, ["name"]);

  return translateUniqueViolation(
    insertRecord<Position>("positions", position),
    toUniqueViolationError,
  );
}

async function findAll() {
  const positionsFound = await runSelectQuery();

  return positionsFound;

  async function runSelectQuery() {
    const results = await database.query<Position>({
      text: `
        SELECT
          *
        FROM
          positions
        WHERE
          deleted_at IS NULL
        ORDER BY
          name,
          created_at
      ;`,
    });

    return results.rows;
  }
}

async function findOneById(id: unknown) {
  return findRecordById<Position>("positions", id, NOT_FOUND_MESSAGE);
}

async function update(id: unknown, inputValues: unknown) {
  const position = validateInput(inputValues);
  const { id: positionId } = await findOneById(id);

  return translateUniqueViolation(
    database.transaction(async (client) => {
      const oldName = await runSelectNameQuery(client, positionId);
      const updatedPosition = await updateRecord<Position>(
        "positions",
        id,
        position,
        NOT_FOUND_MESSAGE,
        client,
      );
      await runUpdateUsersQuery(client, oldName, updatedPosition.name);
      return updatedPosition;
    }),
    toUniqueViolationError,
  );

  async function runSelectNameQuery(client: DatabaseClient, id: string) {
    const results = await client.query<Pick<Position, "name">>({
      text: `
        SELECT
          name
        FROM
          positions
        WHERE
          id = $1
        FOR UPDATE
      ;`,
      values: [id],
    });

    return results.rows[0]!.name;
  }

  // O usuário guarda o nome do cargo. As certidões já emitidas não mudam.
  async function runUpdateUsersQuery(
    client: DatabaseClient,
    oldName: string,
    newName: string,
  ) {
    await client.query({
      text: `
        UPDATE
          users
        SET
          position = $2,
          updated_at = timezone('utc', now())
        WHERE
          LOWER(position) = LOWER($1)
          AND position <> $2
      ;`,
      values: [oldName, newName],
    });
  }
}

async function deletePosition(id: unknown) {
  return softDeleteRecord<Position>("positions", id, NOT_FOUND_MESSAGE);
}

async function deleteMany(ids: unknown) {
  return softDeleteMany<Position>("positions", ids, {
    selectionLabel: "cargos",
    notFoundMessage:
      "Um ou mais cargos selecionados não foram encontrados ou já foram excluídos.",
    notFoundAction: "Atualize a listagem e confira os cargos selecionados.",
  });
}

function validateInput(inputValues: unknown, requiredFields: string[] = []) {
  return validateRecordInput(inputValues, {
    rules: RULES,
    requiredFields,
    objectError: {
      message: "Os dados do cargo devem ser enviados em um objeto.",
      action: "Envie um objeto com o campo name.",
    },
    missingAction: "Informe o nome do cargo.",
  });
}

function toUniqueViolationError() {
  return new ValidationError({
    message: "Já existe um cargo cadastrado com este nome.",
    action: "Escolha outro nome para o cargo.",
  });
}

const position = {
  create,
  findAll,
  findOneById,
  update,
  delete: deletePosition,
  deleteMany,
};

export default position;
