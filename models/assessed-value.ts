import database from "@/infra/database.ts";
import { NotFoundError, ValidationError } from "@/infra/errors.ts";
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
import {
  NUMERIC_FIELDS,
  type NumericField,
} from "@/lib/shared/assessed-value-fields.ts";

// Colunas `numeric`: o `pg` devolve como texto, para não perder casas decimais.
export type AssessedValue = {
  id: string;
  year: number;
  decree: string | null;
  deleted_at: Date | null;
  created_at: Date;
  updated_at: Date;
} & Record<NumericField, string | null>;

const NOT_FOUND_MESSAGE =
  "O registro de valores venais informado não foi encontrado.";
const FIELD_RULES: Record<string, FieldRule> = {
  year: { type: "integer", min: 1, max: 9999 },
  decree: { type: "string", maxLength: 12, nullable: true },
  ...Object.fromEntries(
    NUMERIC_FIELDS.map((field) => [
      field,
      { type: "number", min: 0, max: 9999999999.99, nullable: true } as const,
    ]),
  ),
};

function validateInput(
  inputValues: unknown,
  { requiredFields = [] }: { requiredFields?: string[] } = {},
) {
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

async function create(inputValues: unknown) {
  const values = validateInput(inputValues, { requiredFields: ["year"] });
  return translateUniqueViolation(
    insertRecord<AssessedValue>("assessed_values", values),
    toDuplicatedYearError,
  );
}

async function findAll() {
  const assessedValuesFound = await runSelectQuery();

  return assessedValuesFound;

  async function runSelectQuery() {
    const results = await database.query<AssessedValue>({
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

async function findOneById(id: unknown) {
  return findRecordById<AssessedValue>(
    "assessed_values",
    id,
    NOT_FOUND_MESSAGE,
  );
}

async function update(id: unknown, inputValues: unknown) {
  return translateUniqueViolation(
    updateRecord<AssessedValue>(
      "assessed_values",
      id,
      validateInput(inputValues),
      NOT_FOUND_MESSAGE,
    ),
    toDuplicatedYearError,
  );
}

async function deleteAssessedValue(id: unknown) {
  return softDeleteRecord<AssessedValue>(
    "assessed_values",
    id,
    NOT_FOUND_MESSAGE,
  );
}

async function createMany(inputValues: unknown) {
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
      const records: AssessedValue[] = [];
      for (const assessedValue of assessedValues) {
        records.push(
          await insertRecord<AssessedValue>(
            "assessed_values",
            assessedValue,
            client,
          ),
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

async function findOneByYear(year: number) {
  const assessedValueFound = await runSelectQuery(year);

  return assessedValueFound;

  async function runSelectQuery(year: number) {
    const results = await database.query<AssessedValue>({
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

    return results.rows[0]!;
  }
}

async function deleteMany(ids: unknown) {
  return softDeleteMany<AssessedValue>("assessed_values", ids, {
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
