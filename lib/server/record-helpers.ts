import type { DatabaseError, QueryResultRow } from "pg";

import database, { type DatabaseClient } from "@/infra/database.ts";
import { NotFoundError, ValidationError } from "@/infra/errors.ts";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TABLE_NAME_PATTERN = /^[a-z_]+$/;

// Maior valor de uma coluna `integer` do Postgres.
const MAX_INTEGER = 2147483647;

export const MAX_BULK_DELETE = 500;

type ErrorText = { message: string; action: string };

export type FieldRule = {
  type: "string" | "string_list" | "boolean" | "integer" | "number";
  nullable?: boolean;
  min?: number;
  max?: number;
  maxLength?: number;
};

// Colunas comuns a todas as tabelas.
export type RecordRow = QueryResultRow & { id: string };

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_PATTERN.test(value);
}

// Um ID fora do formato UUID nunca existe no banco. Sem esta checagem o
// Postgres devolve erro 22P02 e a API responderia 5xx em vez de 404.
export function assertRecordId(
  id: unknown,
  { message, action }: ErrorText,
): asserts id is string {
  if (!isUuid(id)) {
    throw new NotFoundError({ message, action });
  }
}

// Dois pedidos simultâneos passam juntos pela checagem feita antes da escrita;
// o índice único do banco barra o segundo, que recebe um erro compreensível em
// vez de 503. `toError` recebe o nome do índice violado.
export async function translateUniqueViolation<Result>(
  promise: Promise<Result>,
  toError: (constraint: string | undefined) => Error,
) {
  try {
    return await promise;
  } catch (error) {
    const { cause } = error as { cause?: DatabaseError };
    if (cause?.code === "23505") {
      throw toError(cause.constraint);
    }
    throw error;
  }
}

function assertTableName(table: string) {
  if (!TABLE_NAME_PATTERN.test(table)) {
    throw new Error(`Nome de tabela inválido: ${table}`);
  }
}

// Valida os dados recebidos conforme `rules` ({ campo: { type, required,
// nullable, min, max, maxLength } }) e devolve só os campos enviados, já com os
// textos aparados.
export function validateRecordInput(
  inputValues: unknown,
  {
    rules,
    allowedFields = Object.keys(rules),
    requiredFields = [],
    objectError,
    missingAction,
  }: {
    rules: Record<string, FieldRule>;
    allowedFields?: string[];
    requiredFields?: string[];
    objectError: ErrorText;
    missingAction: string;
  },
): Record<string, unknown> {
  if (
    !inputValues ||
    typeof inputValues !== "object" ||
    Array.isArray(inputValues)
  ) {
    throw new ValidationError(objectError);
  }

  const values = inputValues as Record<string, unknown>;
  const unknownFields = Object.keys(values).filter(
    (field) => !allowedFields.includes(field),
  );
  if (unknownFields.length) {
    throw new ValidationError({
      message: `Os campos a seguir não podem ser alterados: ${unknownFields.join(", ")}.`,
      action: `Envie apenas os campos: ${allowedFields.join(", ")}.`,
    });
  }

  const missingFields = requiredFields.filter(
    (field) => !Object.hasOwn(values, field),
  );
  if (missingFields.length) {
    throw new ValidationError({
      message: `Os campos obrigatórios não foram informados: ${missingFields.join(", ")}.`,
      action: missingAction,
    });
  }

  return Object.fromEntries(
    allowedFields
      .filter((field) => Object.hasOwn(values, field))
      .map((field) => [
        field,
        validateField(field, values[field], rules[field]!),
      ]),
  );
}

function validateField(field: string, rawValue: unknown, rule: FieldRule) {
  const value = typeof rawValue === "string" ? rawValue.trim() : rawValue;

  if (value === null || value === "") {
    if (!rule.nullable) {
      throw new ValidationError({
        message: `O campo ${field} não pode ficar vazio.`,
        action: "Preencha o campo obrigatório e tente novamente.",
      });
    }
    return null;
  }

  if (rule.type === "string") {
    if (
      typeof value !== "string" ||
      (rule.maxLength && value.length > rule.maxLength)
    ) {
      throw new ValidationError({
        message: `O campo ${field} deve ser um texto válido${rule.maxLength ? ` de até ${rule.maxLength} caracteres` : ""}.`,
        action: "Revise o texto informado.",
      });
    }
    return value;
  }

  if (rule.type === "string_list") {
    if (
      !Array.isArray(value) ||
      !value.every((item) => typeof item === "string")
    ) {
      throw new ValidationError({
        message: `O campo ${field} deve ser uma lista de textos.`,
        action: "Revise a lista informada.",
      });
    }
    return [...new Set(value)];
  }

  if (rule.type === "boolean") {
    if (typeof value !== "boolean") {
      throw new ValidationError({
        message: `O campo ${field} deve ser verdadeiro ou falso.`,
        action: "Informe um valor booleano.",
      });
    }
    return value;
  }

  const isInteger = rule.type === "integer";
  const { min = -Infinity, max = isInteger ? MAX_INTEGER : Infinity } = rule;
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    (isInteger
      ? !Number.isInteger(value)
      : Math.round(value * 100) / 100 !== value) ||
    value < min ||
    value > max
  ) {
    throw new ValidationError({
      message: `O campo ${field} deve ser um número ${isInteger ? "inteiro" : "com até duas casas decimais"}${describeRange(rule)}.`,
      action: "Revise o número informado.",
    });
  }
  return value;
}

function describeRange({ min, max }: FieldRule) {
  if (min === undefined) {
    return "";
  }
  return max === undefined ? ` a partir de ${min}` : ` entre ${min} e ${max}`;
}

export async function insertRecord<Row extends RecordRow>(
  table: string,
  values: Record<string, unknown>,
  client: DatabaseClient = database,
) {
  assertTableName(table);

  const newRecord = await runInsertQuery(client, table, values);

  return newRecord;

  async function runInsertQuery(
    client: DatabaseClient,
    table: string,
    values: Record<string, unknown>,
  ) {
    const columns = Object.keys(values);
    const placeholders = columns.map((column, index) => `$${index + 1}`);

    const results = await client.query<Row>({
      text: `
        INSERT INTO
          ${table} (${columns.join(", ")})
        VALUES
          (${placeholders.join(", ")})
        RETURNING
          *
      ;`,
      values: Object.values(values),
    });

    return results.rows[0]!;
  }
}

export async function findRecordById<Row extends RecordRow>(
  table: string,
  id: unknown,
  message: string,
) {
  assertTableName(table);
  const notFound = { message, action: "Verifique o ID e tente novamente." };
  assertRecordId(id, notFound);

  const recordFound = await runSelectQuery(table, id);

  return recordFound;

  async function runSelectQuery(table: string, id: string) {
    const results = await database.query<Row>({
      text: `
        SELECT
          *
        FROM
          ${table}
        WHERE
          id = $1
          AND deleted_at IS NULL
        LIMIT
          1
      ;`,
      values: [id],
    });

    if (results.rowCount === 0) {
      throw new NotFoundError(notFound);
    }

    return results.rows[0]!;
  }
}

export async function updateRecord<Row extends RecordRow>(
  table: string,
  id: unknown,
  values: Record<string, unknown>,
  message: string,
  client: DatabaseClient = database,
) {
  assertTableName(table);
  const columns = Object.keys(values);
  if (!columns.length) {
    throw new ValidationError({
      message: "Nenhum dado foi informado para atualização.",
      action: "Informe ao menos um campo que deseja alterar.",
    });
  }
  const assignments = columns.map(
    (column, index) => `${column} = $${index + 2}`,
  );
  return changeRecord<Row>(
    table,
    id,
    assignments,
    Object.values(values),
    message,
    client,
  );
}

export async function softDeleteRecord<Row extends RecordRow>(
  table: string,
  id: unknown,
  message: string,
  client: DatabaseClient = database,
) {
  assertTableName(table);
  const assignments = ["deleted_at = timezone('utc', now())"];
  return changeRecord<Row>(table, id, assignments, [], message, client);
}

async function changeRecord<Row extends RecordRow>(
  table: string,
  id: unknown,
  assignments: string[],
  values: unknown[],
  message: string,
  client: DatabaseClient,
) {
  const notFound = {
    message,
    action: "Atualize a lista e tente novamente.",
  };
  assertRecordId(id, notFound);

  const changedRecord = await runUpdateQuery(
    client,
    table,
    id,
    assignments,
    values,
  );

  return changedRecord;

  async function runUpdateQuery(
    client: DatabaseClient,
    table: string,
    id: string,
    assignments: string[],
    values: unknown[],
  ) {
    const results = await client.query<Row>({
      text: `
        UPDATE
          ${table}
        SET
          ${assignments.join(", ")},
          updated_at = timezone('utc', now())
        WHERE
          id = $1
          AND deleted_at IS NULL
        RETURNING
          *
      ;`,
      values: [id, ...values],
    });

    if (results.rowCount === 0) {
      throw new NotFoundError(notFound);
    }

    return results.rows[0]!;
  }
}

export async function softDeleteMany<Row extends RecordRow>(
  table: string,
  ids: unknown,
  {
    selectionLabel,
    notFoundMessage,
    notFoundAction,
  }: {
    selectionLabel: string;
    notFoundMessage: string;
    notFoundAction: string;
  },
) {
  assertTableName(table);

  if (
    !Array.isArray(ids) ||
    ids.length === 0 ||
    ids.length > MAX_BULK_DELETE ||
    !ids.every(isUuid) ||
    new Set(ids).size !== ids.length
  ) {
    throw new ValidationError({
      message: `A exclusão em lote deve conter entre 1 e ${MAX_BULK_DELETE} IDs únicos.`,
      action: `Revise a seleção de ${selectionLabel} e tente novamente.`,
    });
  }

  return database.transaction(async (client) => {
    const deletedRecords = await runUpdateQuery(client, table, ids);

    if (deletedRecords.length !== ids.length) {
      throw new NotFoundError({
        message: notFoundMessage,
        action: notFoundAction,
      });
    }

    return deletedRecords;
  });

  async function runUpdateQuery(
    client: DatabaseClient,
    table: string,
    ids: string[],
  ) {
    const results = await client.query<Row>({
      text: `
        UPDATE
          ${table}
        SET
          deleted_at = timezone('utc', now()),
          updated_at = timezone('utc', now())
        WHERE
          id = ANY($1::UUID[])
          AND deleted_at IS NULL
        RETURNING
          *
      ;`,
      values: [ids],
    });

    return results.rows;
  }
}
