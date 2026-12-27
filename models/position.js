import database from "@/infra/database.js";
import { ValidationError } from "@/infra/errors.js";
import {
  findRecordById,
  insertRecord,
  softDeleteMany,
  softDeleteRecord,
  translateUniqueViolation,
  updateRecord,
  validateRecordInput,
} from "@/lib/server/record-helpers.js";

const NOT_FOUND_MESSAGE = "O cargo informado não foi encontrado.";

const RULES = { name: { type: "string", maxLength: 60 } };

async function create(inputValues) {
  const position = validateInput(inputValues, ["name"]);

  return translateUniqueViolation(
    insertRecord("positions", position),
    toUniqueViolationError,
  );
}

async function findAll() {
  const positionsFound = await runSelectQuery();

  return positionsFound;

  async function runSelectQuery() {
    const results = await database.query({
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

async function findOneById(id) {
  return findRecordById("positions", id, NOT_FOUND_MESSAGE);
}

async function update(id, inputValues) {
  const position = validateInput(inputValues);
  if (position.name) {
    await findOneById(id);
  }

  return translateUniqueViolation(
    updateRecord("positions", id, position, NOT_FOUND_MESSAGE),
    toUniqueViolationError,
  );
}

async function deletePosition(id) {
  return softDeleteRecord("positions", id, NOT_FOUND_MESSAGE);
}

async function deleteMany(ids) {
  return softDeleteMany("positions", ids, {
    selectionLabel: "cargos",
    notFoundMessage:
      "Um ou mais cargos selecionados não foram encontrados ou já foram excluídos.",
    notFoundAction: "Atualize a listagem e confira os cargos selecionados.",
  });
}

function validateInput(inputValues, requiredFields = []) {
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
