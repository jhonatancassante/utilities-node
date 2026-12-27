import database from "@/infra/database.js";
import { NotFoundError, ValidationError } from "@/infra/errors.js";
import {
  findRecordById,
  insertRecord,
  softDeleteMany,
  softDeleteRecord,
  translateUniqueViolation,
  updateRecord,
  validateRecordInput,
} from "@/lib/server/record-helpers.js";
import { NUMERIC_FIELDS } from "@/lib/shared/assessed-value-fields.js";

const NOT_FOUND_MESSAGE =
  "O registro de valores venais informado não foi encontrado.";
const FIELD_RULES = {
  year: { type: "integer", min: 1, max: 9999 },
  decree: { type: "string", maxLength: 12, nullable: true },
  ...Object.fromEntries(
    NUMERIC_FIELDS.map((field) => [
      field,
      { type: "number", min: 0, max: 9999999999.99, nullable: true },
    ]),
  ),
};

function validateInput(inputValues, { requiredFields = [] } = {}) {
  return validateRecordInput(inputValues, {
    rules: FIELD_RULES,
    requiredFields,
    objectError: {
      message: "Os dados dos valores venais devem ser enviados em um objeto.",
      action: "Envie um objeto com os campos do registro.",
    },
    missingAction: "Informe o ano de referência dos valores venais.",
  });
}

async function create(inputValues) {
  const values = validateInput(inputValues, { requiredFields: ["year"] });
  return translateUniqueViolation(
    insertRecord("assessed_values", values),
    toDuplicatedYearError,
  );
}

async function findAll() {
  const assessedValuesFound = await runSelectQuery();

  return assessedValuesFound;

  async function runSelectQuery() {
    const results = await database.query({
      text: `
        SELECT
          *
        FROM
          assessed_values
        WHERE
          deleted_at IS NULL
        ORDER BY
          year DESC,
          created_at DESC
      ;`,
    });

    return results.rows;
  }
}

async function findOneById(id) {
  return findRecordById("assessed_values", id, NOT_FOUND_MESSAGE);
}

async function update(id, inputValues) {
  return translateUniqueViolation(
    updateRecord(
      "assessed_values",
      id,
      validateInput(inputValues),
      NOT_FOUND_MESSAGE,
    ),
    toDuplicatedYearError,
  );
}

async function deleteAssessedValue(id) {
  return softDeleteRecord("assessed_values", id, NOT_FOUND_MESSAGE);
}

async function createMany(inputValues) {
  if (
    !Array.isArray(inputValues) ||
    inputValues.length === 0 ||
    inputValues.length > 500
  ) {
    throw new ValidationError({
      message: "A importação deve conter entre 1 e 500 registros.",
      action: "Revise o arquivo CSV e tente importar novamente.",
    });
  }

  const assessedValues = inputValues.map((input) =>
    validateInput(input, { requiredFields: ["year"] }),
  );
  return translateUniqueViolation(
    database.transaction(async (client) => {
      const records = [];
      for (const assessedValue of assessedValues) {
        records.push(
          await insertRecord("assessed_values", assessedValue, client),
        );
      }
      return records;
    }),
    toDuplicatedYearError,
  );
}

function toDuplicatedYearError() {
  return new ValidationError({
    message: "Já existem valores venais cadastrados para este exercício.",
    action: "Edite o registro existente ou informe outro exercício.",
  });
}

async function findOneByYear(year) {
  const assessedValueFound = await runSelectQuery(year);

  return assessedValueFound;

  async function runSelectQuery(year) {
    const results = await database.query({
      text: `
        SELECT
          *
        FROM
          assessed_values
        WHERE
          year = $1
          AND deleted_at IS NULL
        ORDER BY
          created_at DESC
        LIMIT
          1
      ;`,
      values: [year],
    });

    if (results.rowCount === 0) {
      throw new NotFoundError({
        message: `Não foram encontrados valores venais cadastrados para o exercício ${year}.`,
        action:
          "Cadastre os valores venais do exercício solicitado e tente novamente.",
      });
    }

    return results.rows[0];
  }
}

async function deleteMany(ids) {
  return softDeleteMany("assessed_values", ids, {
    selectionLabel: "registros de valores venais",
    notFoundMessage:
      "Um ou mais registros selecionados não foram encontrados ou já foram excluídos.",
    notFoundAction: "Atualize a listagem e confira os registros selecionados.",
  });
}

const assessedValue = {
  create,
  findOneByYear,
  findAll,
  findOneById,
  update,
  delete: deleteAssessedValue,
  deleteMany,
  createMany,
};

export default assessedValue;
