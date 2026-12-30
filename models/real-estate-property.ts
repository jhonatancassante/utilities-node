import database, { type DatabaseClient } from "@/infra/database.ts";
import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from "@/infra/errors.ts";
import findPage, {
  type PageQuery,
  parseIntegerParam,
} from "@/lib/server/find-page.ts";
import { normalizeRegistration } from "@/lib/shared/property-registration.ts";
import {
  assertRecordId,
  type FieldRule,
  findRecordById,
  insertRecord,
  softDeleteMany,
  softDeleteRecord,
  translateUniqueViolation,
  updateRecord,
  validateRecordInput,
} from "@/lib/server/record-helpers.ts";

// Colunas `numeric`: o `pg` devolve como texto, para não perder casas decimais.
export type RealEstateProperty = {
  id: string;
  year: number;
  physical_property_id: number;
  physical_registration: string;
  ctm: string;
  ctm_count: number;
  grouping: string;
  property_block: string | null;
  property_lots: string | null;
  land_area: string;
  built_area: string;
  property_neighborhood: string;
  owner_name: string;
  promissory_buyer: string | null;
  land_sector: string;
  property_street: string;
  property_number: string | null;
  property_complement: string | null;
  construction_type: number | null;
  ideal_fraction: string | null;
  points: number | null;
  annual: boolean;
  deleted_at: Date | null;
  created_at: Date;
  updated_at: Date;
};

// Os campos já conferidos por `validateInput`; só os enviados.
type PropertyValues = Record<string, unknown> & {
  year?: number;
  physical_property_id?: number;
  physical_registration?: string;
  ctm?: string;
  grouping?: string;
  land_area?: number;
  ideal_fraction?: number | string | null;
  annual?: boolean;
};

// Na importação o ano é obrigatório e `annual` já saiu com o valor padrão.
type BulkProperty = PropertyValues & { year: number; annual: boolean };

type ImportSession = {
  id: string;
  total_records: number;
  total_chunks: number;
  status: string;
};
type ImportChunk = {
  chunk_index: number;
  records: unknown[];
  record_count: number;
};

const NOT_FOUND_MESSAGE = "O imóvel informado não foi encontrado.";

const FIELD_RULES: Record<string, FieldRule & { required?: boolean }> = {
  year: { type: "integer", min: 1, max: 9999 },
  physical_property_id: { type: "integer", min: 1, required: true },
  physical_registration: { type: "string", required: true },
  ctm: { type: "string", required: true },
  ctm_count: { type: "integer", min: 0, required: true },
  grouping: { type: "string", maxLength: 1, required: true },
  property_block: { type: "string", maxLength: 20, nullable: true },
  property_lots: { type: "string", maxLength: 20, nullable: true },
  land_area: { type: "number", min: 0, max: 9999999999.99, required: true },
  built_area: { type: "number", min: 0, max: 9999999999.99 },
  property_neighborhood: { type: "string", maxLength: 70, required: true },
  owner_name: { type: "string", maxLength: 150, required: true },
  promissory_buyer: { type: "string", maxLength: 150, nullable: true },
  land_sector: { type: "string", maxLength: 4, required: true },
  property_street: { type: "string", maxLength: 150, required: true },
  property_number: { type: "number", min: 0, nullable: true },
  property_complement: { type: "string", maxLength: 150, nullable: true },
  construction_type: { type: "integer", min: 0, nullable: true },
  ideal_fraction: {
    type: "number",
    min: 0,
    max: 9999999999.99,
    nullable: true,
  },
  points: { type: "integer", min: 0, nullable: true },
  annual: { type: "boolean" },
};
const WRITABLE_FIELDS = Object.keys(FIELD_RULES);
const MAX_BULK_RECORDS = 100000;
const INSERT_BATCH_SIZE = 500;
const MAX_IMPORT_CHUNKS = 1000;
const MAX_IMPORT_CHUNK_BYTES = 1024 * 1024; // 1 MB

const IMPORT_NOT_FOUND = {
  message: "A sessão de importação não foi encontrada ou expirou.",
  action: "Inicie uma nova importação do arquivo.",
};

function isInteger(value: unknown): value is number {
  return Number.isInteger(value);
}

function formatCtm(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.length !== 11) {
    return value;
  }
  return (
    digits.slice(0, 2) + "." + digits.slice(2, 7) + "." + digits.slice(7, 11)
  );
}

const REQUIRED_FIELDS = WRITABLE_FIELDS.filter(
  (field) => FIELD_RULES[field]!.required,
);

function validateInput(
  inputValues: unknown,
  { requiredFields = [] }: { requiredFields?: string[] } = {},
) {
  const property: PropertyValues = validateRecordInput(inputValues, {
    rules: FIELD_RULES,
    requiredFields,
    objectError: {
      message: "Os dados do imóvel devem ser enviados em um objeto.",
      action: "Envie um objeto com os campos cadastrais do imóvel.",
    },
    missingAction: "Preencha os dados cadastrais obrigatórios do imóvel.",
  });
  if (property.ctm) {
    property.ctm = formatCtm(property.ctm);
  }
  if (property.physical_registration) {
    property.physical_registration = normalizeRegistration(
      property.physical_registration,
    );
  }
  if (property.grouping) {
    property.grouping = property.grouping.toUpperCase();
  }
  return property;
}

function applyIdealFractionDefault(property: PropertyValues) {
  if (property.ideal_fraction == null && Object.hasOwn(property, "land_area")) {
    property.ideal_fraction = property.land_area;
  }
  return property;
}

function getColumns(property: PropertyValues) {
  return WRITABLE_FIELDS.filter((field) => Object.hasOwn(property, field));
}

async function upsertRecords(
  client: DatabaseClient,
  properties: PropertyValues[],
  annual: boolean,
) {
  const records: RealEstateProperty[] = [];
  let start = 0;

  while (start < properties.length) {
    const columns = getColumns(properties[start]!);
    let end = start + 1;

    while (
      end < properties.length &&
      end - start < INSERT_BATCH_SIZE &&
      JSON.stringify(getColumns(properties[end]!)) === JSON.stringify(columns)
    ) {
      end += 1;
    }

    const batch = properties.slice(start, end);
    records.push(...(await runInsertQuery(client, columns, batch, annual)));
    start = end;
  }

  return records;

  async function runInsertQuery(
    client: DatabaseClient,
    columns: string[],
    batch: PropertyValues[],
    annual: boolean,
  ) {
    const valueGroups = batch.map((_, rowIndex) => {
      const placeholders = columns.map(
        (_, columnIndex) => `$${rowIndex * columns.length + columnIndex + 1}`,
      );
      return `(${placeholders.join(", ")})`;
    });
    const conflictColumns = annual
      ? ["year", "physical_property_id"]
      : ["physical_property_id"];
    const updates = columns
      .filter((field) => !conflictColumns.includes(field))
      .map((field) => `${field} = EXCLUDED.${field}`);

    const results = await client.query<RealEstateProperty>({
      text: `
        INSERT INTO
          real_estate_properties (${columns.join(", ")})
        VALUES
          ${valueGroups.join(", ")}
        ON CONFLICT (${conflictColumns.join(", ")})
        WHERE
          annual = ${annual}
          AND deleted_at IS NULL
        DO UPDATE
        SET
          ${updates.join(", ")},
          updated_at = timezone('utc', now())
        RETURNING
          *
      ;`,
      values: batch.flatMap((property) =>
        columns.map((field) => property[field]),
      ),
    });

    return results.rows;
  }
}

// Escritas simultâneas esperam: a conferência do que já existe continua valendo
// até a gravação.
async function lockProperties(client: DatabaseClient) {
  await runLockQuery(client);

  async function runLockQuery(client: DatabaseClient) {
    await client.query({
      text: `
        LOCK TABLE
          real_estate_properties IN SHARE ROW EXCLUSIVE MODE
      ;`,
    });
  }
}

async function create(inputValues: unknown) {
  const property = applyIdealFractionDefault(
    validateInput(inputValues, {
      requiredFields: REQUIRED_FIELDS,
    }),
  );
  if (!Object.hasOwn(property, "annual")) {
    property.annual = false;
  }

  return translateUniqueViolation(
    database.transaction(async (client) => {
      await lockProperties(client);

      if (property.annual) {
        return insertRecord<RealEstateProperty>(
          "real_estate_properties",
          property,
          client,
        );
      }

      const [record] = await upsertRecords(client, [property], false);
      return record!;
    }),
    toDuplicatedPropertyError,
  );
}

function toDuplicatedPropertyError() {
  return new ConflictError({
    message:
      "Já existe um cadastro para este código de imóvel. Para alterá-lo, pesquise o registro e utilize a opção Alterar.",
    action: "Cancele o cadastro e localize o imóvel existente na listagem.",
  });
}

// `query`: page, page_size, sort, direction, search, year e annual.
async function list(query: PageQuery = {}) {
  const conditions: (string | [string, unknown])[] = ["deleted_at IS NULL"];
  if (query.year !== undefined) {
    conditions.push(["year = ?", parseIntegerParam("year", query.year)]);
  }
  if (query.annual !== undefined) {
    conditions.push(["annual = ?", query.annual === "true"]);
  }

  const page = await findPage<RealEstateProperty>({
    from: "real_estate_properties",
    conditions,
    searchColumns: [
      "id",
      "physical_property_id",
      "physical_registration",
      "ctm",
    ],
    sortColumns: Object.fromEntries(
      WRITABLE_FIELDS.map((field) => [field, field]),
    ),
    defaultOrder: "year DESC, physical_registration, ctm, id",
    query,
  });
  const years = await runSelectYearsQuery();

  return { ...page, years, latest_exercise: await findLatestExercise() };

  async function runSelectYearsQuery() {
    const results = await database.query<{ year: number }>({
      text: `
        SELECT
          DISTINCT year
        FROM
          real_estate_properties
        WHERE
          deleted_at IS NULL
        ORDER BY
          year DESC
      ;`,
    });

    return results.rows.map((row) => row.year);
  }
}

async function findOneById(id: unknown) {
  return findRecordById<RealEstateProperty>(
    "real_estate_properties",
    id,
    NOT_FOUND_MESSAGE,
  );
}

async function update(id: unknown, inputValues: unknown) {
  const property = validateInput(inputValues);
  // Fração limpa: volta a valer a área do terreno (a enviada ou a cadastrada).
  if (property.ideal_fraction === null) {
    property.ideal_fraction =
      property.land_area ?? (await findOneById(id)).land_area;
  }
  return translateUniqueViolation(
    updateRecord<RealEstateProperty>(
      "real_estate_properties",
      id,
      property,
      NOT_FOUND_MESSAGE,
    ),
    toDuplicatedPropertyError,
  );
}

async function deleteProperty(id: unknown) {
  return softDeleteRecord<RealEstateProperty>(
    "real_estate_properties",
    id,
    NOT_FOUND_MESSAGE,
  );
}

async function deleteMany(ids: unknown) {
  return softDeleteMany<RealEstateProperty>("real_estate_properties", ids, {
    selectionLabel: "imóveis",
    notFoundMessage:
      "Um ou mais imóveis selecionados não foram encontrados ou já foram excluídos.",
    notFoundAction: "Atualize a listagem e confira os registros selecionados.",
  });
}

function prepareBulkRecords(inputValues: unknown) {
  if (
    !Array.isArray(inputValues) ||
    inputValues.length === 0 ||
    inputValues.length > MAX_BULK_RECORDS
  ) {
    throw new ValidationError({
      message: "O cadastro em lote deve conter entre 1 e 100.000 imóveis.",
      action: "Revise os dados enviados e tente novamente.",
    });
  }
  const properties = inputValues.map((input) => {
    const property = applyIdealFractionDefault(
      validateInput(input, {
        requiredFields: ["year", ...REQUIRED_FIELDS],
      }),
    );
    if (!Object.hasOwn(property, "annual")) {
      property.annual = false;
    }
    return property as BulkProperty;
  });
  const annual = properties[0]!.annual;
  if (properties.some((property) => property.annual !== annual)) {
    throw new ValidationError({
      message:
        "Todos os imóveis da importação devem ter a mesma situação de atualização.",
      action:
        "Confira o campo Atualizado e gere novamente a prévia do arquivo.",
    });
  }
  const identifiers = properties.map((property) =>
    annual
      ? property.year + ":" + property.physical_property_id
      : String(property.physical_property_id),
  );
  if (new Set(identifiers).size !== identifiers.length) {
    throw new ValidationError({
      message: annual
        ? "O arquivo contém códigos de imóvel repetidos para o mesmo ano."
        : "O arquivo contém códigos de imóvel repetidos.",
      action: "Corrija os registros duplicados no arquivo e tente novamente.",
    });
  }
  return properties;
}

// O último exercício lançado. No atualizado vale o ano da maioria: um imóvel
// avulso cadastrado com o ano novo não é o lançamento do exercício.
async function findLatestExercise(client: DatabaseClient = database) {
  const latestExercise = await runSelectQuery(client);

  return latestExercise;

  async function runSelectQuery(client: DatabaseClient) {
    const results = await client.query<{ latest: number | null }>({
      text: `
        SELECT
          GREATEST(
            MAX(year) FILTER (
              WHERE
                annual
            ),
            mode() WITHIN GROUP (
              ORDER BY
                year
            ) FILTER (
              WHERE
                NOT annual
            )
          ) AS latest
        FROM
          real_estate_properties
        WHERE
          deleted_at IS NULL
      ;`,
    });

    return results.rows[0]!.latest;
  }
}

// Um exercício mais novo que o último é lançado no anual e no atualizado, que
// recomeça igual ao anual. Um ano antigo não substitui o atualizado.
async function isNewExercise(
  client: DatabaseClient,
  properties: BulkProperty[],
) {
  const { year } = properties[0]!;
  return (
    year > ((await findLatestExercise(client)) ?? 0) &&
    properties.every((property) => property.year === year)
  );
}

async function launchNewExercise(
  client: DatabaseClient,
  properties: BulkProperty[],
  overwriteExisting: boolean,
) {
  const { year } = properties[0]!;
  const total = await runSelectQuery(client);
  if (total && !overwriteExisting) {
    throw new ConflictError({
      message: `O exercício ${year} ainda não foi lançado e será gravado no anual e no atualizado. Os ${total} imóvel(is) do cadastro atualizado atual serão substituídos pelos ${properties.length} do arquivo. Os cadastros anuais dos outros anos não mudam.`,
      action:
        "Escolha Continuar para lançar o exercício ou Cancelar para interromper a importação.",
    });
  }
  await upsertRecords(
    client,
    properties.map((property) => ({ ...property, annual: true })),
    true,
  );
  await runDeleteQuery(client);
  await runInsertQuery(client, year);

  async function runSelectQuery(client: DatabaseClient) {
    const results = await client.query<{ total: number }>({
      text: `
        SELECT
          COUNT(*)::int AS total
        FROM
          real_estate_properties
        WHERE
          annual = false
          AND deleted_at IS NULL
      ;`,
    });

    return results.rows[0]!.total;
  }

  async function runDeleteQuery(client: DatabaseClient) {
    await client.query({
      text: `
        DELETE FROM
          real_estate_properties
        WHERE
          annual = false
      ;`,
    });
  }

  async function runInsertQuery(client: DatabaseClient, year: number) {
    const columns = WRITABLE_FIELDS.filter((field) => field !== "annual").join(
      ", ",
    );

    await client.query({
      text: `
        INSERT INTO
          real_estate_properties (${columns}, annual)
        SELECT
          ${columns},
          false
        FROM
          real_estate_properties
        WHERE
          annual = true
          AND year = $1
          AND deleted_at IS NULL
      ;`,
      values: [year],
    });
  }
}

async function persistBulkRecords(
  client: DatabaseClient,
  properties: BulkProperty[],
  overwriteExisting: boolean,
) {
  await lockProperties(client);
  if (await isNewExercise(client, properties)) {
    return launchNewExercise(client, properties, overwriteExisting);
  }
  const { annual } = properties[0]!;
  const total = await runSelectQuery(client, properties, annual);
  if (total && !overwriteExisting) {
    throw new ConflictError({
      message: `No cadastro ${annual ? "anual" : "atualizado"}, ${total} imóvel(is) do arquivo já existe(m) e será(ão) atualizado(s), e ${properties.length - total} será(ão) incluído(s). Os imóveis que não estão no arquivo não mudam.`,
      action:
        "Escolha Continuar para atualizar os existentes ou Cancelar para interromper a importação.",
    });
  }
  await upsertRecords(client, properties, annual);

  // O atualizado tem um só registro por imóvel, qualquer que seja o ano.
  async function runSelectQuery(
    client: DatabaseClient,
    properties: BulkProperty[],
    annual: boolean,
  ) {
    const results = await client.query<{ total: number }>({
      text: `
        SELECT
          COUNT(*)::int AS total
        FROM
          real_estate_properties AS property
          INNER JOIN unnest($1::integer[], $2::integer[]) AS file (year, physical_property_id) ON file.physical_property_id = property.physical_property_id
          AND (
            property.annual = false
            OR file.year = property.year
          )
        WHERE
          property.annual = $3
          AND property.deleted_at IS NULL
      ;`,
      values: [
        properties.map((property) => property.year),
        properties.map((property) => property.physical_property_id),
        annual,
      ],
    });

    return results.rows[0]!.total;
  }
}

async function createImport({
  userId,
  totalRecords,
  totalChunks,
}: {
  userId: string;
  totalRecords: unknown;
  totalChunks: unknown;
}) {
  if (
    typeof userId !== "string" ||
    !isInteger(totalRecords) ||
    totalRecords < 1 ||
    totalRecords > MAX_BULK_RECORDS ||
    !isInteger(totalChunks) ||
    totalChunks < 1 ||
    totalChunks > MAX_IMPORT_CHUNKS ||
    totalChunks > totalRecords
  ) {
    throw new ValidationError({
      message: "Os dados da sessão de importação são inválidos.",
      action: "Reinicie a importação e confira a quantidade de registros.",
    });
  }
  return database.transaction(async (client) => {
    await runDeleteQuery(client);
    return runInsertQuery(client, userId, totalRecords, totalChunks);
  });

  async function runDeleteQuery(client: DatabaseClient) {
    await client.query({
      text: `
        DELETE FROM
          real_estate_property_imports
        WHERE
          expires_at <= now()
      ;`,
    });
  }

  async function runInsertQuery(
    client: DatabaseClient,
    userId: string,
    totalRecords: number,
    totalChunks: number,
  ) {
    const results = await client.query<{ id: string }>({
      text: `
        INSERT INTO
          real_estate_property_imports (user_id, total_records, total_chunks)
        VALUES
          ($1, $2, $3)
        RETURNING
          id
      ;`,
      values: [userId, totalRecords, totalChunks],
    });

    return results.rows[0]!;
  }
}

// A linha fica travada até o fim da transação: dois pedidos da mesma importação
// não se misturam.
async function findOneImportForUpdate(
  client: DatabaseClient,
  importId: string,
  userId: string,
) {
  const importFound = await runSelectQuery(client, importId, userId);

  return importFound;

  async function runSelectQuery(
    client: DatabaseClient,
    importId: string,
    userId: string,
  ) {
    const results = await client.query<ImportSession>({
      text: `
        SELECT
          id,
          total_records,
          total_chunks,
          status
        FROM
          real_estate_property_imports
        WHERE
          id = $1
          AND user_id = $2
          AND expires_at > now()
        FOR UPDATE
      ;`,
      values: [importId, userId],
    });

    if (results.rowCount === 0) {
      throw new NotFoundError(IMPORT_NOT_FOUND);
    }

    return results.rows[0]!;
  }
}

async function addImportChunk({
  importId,
  userId,
  chunkIndex,
  records,
}: {
  importId: unknown;
  userId: string;
  chunkIndex: unknown;
  records: unknown;
}) {
  assertRecordId(importId, IMPORT_NOT_FOUND);

  if (
    !Array.isArray(records) ||
    records.length === 0 ||
    !isInteger(chunkIndex) ||
    chunkIndex < 0 ||
    Buffer.byteLength(JSON.stringify(records), "utf8") > MAX_IMPORT_CHUNK_BYTES
  ) {
    throw new ValidationError({
      message: "O lote enviado é inválido ou excede o tamanho permitido.",
      action: "Divida os registros em lotes menores e tente novamente.",
    });
  }
  return database.transaction(async (client) => {
    const importSession = await findOneImportForUpdate(
      client,
      importId,
      userId,
    );
    if (importSession.status !== "receiving") {
      throw new ConflictError({
        message: "A importação não está mais recebendo lotes.",
        action: "Finalize ou cancele a sessão atual.",
      });
    }
    if (chunkIndex >= importSession.total_chunks) {
      throw new ValidationError({
        message: "O número do lote está fora da sequência esperada.",
        action: "Reenvie o lote usando o índice informado pela importação.",
      });
    }
    const existingChunk = await runSelectQuery(
      client,
      importId,
      chunkIndex,
      records,
    );
    if (existingChunk) {
      if (!existingChunk.matches) {
        throw new ConflictError({
          message: "O lote já foi recebido com conteúdo diferente.",
          action: "Não altere os dados de uma importação em andamento.",
        });
      }
      return { received: true, duplicate: true };
    }
    await runInsertQuery(client, importId, chunkIndex, records);
    return { received: true, duplicate: false };
  });

  async function runSelectQuery(
    client: DatabaseClient,
    importId: string,
    chunkIndex: number,
    records: unknown[],
  ) {
    const results = await client.query<{ matches: boolean }>({
      text: `
        SELECT
          records = $3::jsonb AS matches
        FROM
          real_estate_property_import_chunks
        WHERE
          import_id = $1
          AND chunk_index = $2
      ;`,
      values: [importId, chunkIndex, JSON.stringify(records)],
    });

    return results.rows[0];
  }

  async function runInsertQuery(
    client: DatabaseClient,
    importId: string,
    chunkIndex: number,
    records: unknown[],
  ) {
    await client.query({
      text: `
        INSERT INTO
          real_estate_property_import_chunks (import_id, chunk_index, records, record_count)
        VALUES
          ($1, $2, $3::jsonb, $4)
      ;`,
      values: [importId, chunkIndex, JSON.stringify(records), records.length],
    });
  }
}

async function finalizeImport({
  importId,
  userId,
  overwriteExisting = false,
}: {
  importId: unknown;
  userId: string;
  overwriteExisting?: boolean;
}) {
  assertRecordId(importId, IMPORT_NOT_FOUND);

  return database.transaction(async (client) => {
    const importSession = await findOneImportForUpdate(
      client,
      importId,
      userId,
    );
    if (importSession.status !== "receiving") {
      throw new ConflictError({
        message: "A importação já está sendo finalizada.",
        action: "Aguarde a conclusão da operação.",
      });
    }
    const chunks = await runSelectQuery(client, importId);
    const complete =
      chunks.length === importSession.total_chunks &&
      chunks.every((chunk, index) => chunk.chunk_index === index);
    const receivedRecords = chunks.reduce(
      (total, chunk) => total + chunk.record_count,
      0,
    );
    if (!complete || receivedRecords !== importSession.total_records) {
      throw new ValidationError({
        message: "A importação ainda não recebeu todos os lotes esperados.",
        action: "Reenvie os lotes pendentes antes de finalizar.",
      });
    }
    const records = chunks.flatMap((chunk) => chunk.records);
    const properties = prepareBulkRecords(records);
    await persistBulkRecords(client, properties, overwriteExisting);
    await runDeleteQuery(client, importId);
    return { importedCount: properties.length };
  });

  async function runSelectQuery(client: DatabaseClient, importId: string) {
    const results = await client.query<ImportChunk>({
      text: `
        SELECT
          chunk_index,
          records,
          record_count
        FROM
          real_estate_property_import_chunks
        WHERE
          import_id = $1
        ORDER BY
          chunk_index
      ;`,
      values: [importId],
    });

    return results.rows;
  }

  async function runDeleteQuery(client: DatabaseClient, importId: string) {
    await client.query({
      text: `
        DELETE FROM
          real_estate_property_imports
        WHERE
          id = $1
      ;`,
      values: [importId],
    });
  }
}

async function cancelImport({
  importId,
  userId,
}: {
  importId: unknown;
  userId: string;
}) {
  assertRecordId(importId, IMPORT_NOT_FOUND);

  const cancelledImport = await runDeleteQuery(importId, userId);

  return { id: cancelledImport.id, cancelled: true };

  async function runDeleteQuery(importId: string, userId: string) {
    const results = await database.query<{ id: string }>({
      text: `
        DELETE FROM
          real_estate_property_imports
        WHERE
          id = $1
          AND user_id = $2
        RETURNING
          id
      ;`,
      values: [importId, userId],
    });

    if (results.rowCount === 0) {
      throw new NotFoundError({
        message: "A sessão de importação não foi encontrada.",
        action: "Atualize a página e tente novamente.",
      });
    }

    return results.rows[0]!;
  }
}

// O atualizado é um só por imóvel, qualquer que seja o ano; o ano só separa os
// lançamentos anuais. Sem cadastro em `year`, vale o de `fallbackYear`.
async function findOneByPhysicalPropertyIdAndYear(
  physicalPropertyId: number,
  year: number,
  { annual, fallbackYear }: { annual: boolean; fallbackYear: number },
) {
  const propertyFound = await runSelectQuery(
    physicalPropertyId,
    year,
    annual,
    fallbackYear,
  );

  return propertyFound;

  async function runSelectQuery(
    physicalPropertyId: number,
    year: number,
    annual: boolean,
    fallbackYear: number,
  ) {
    const results = await database.query<RealEstateProperty>({
      text: `
        SELECT
          *
        FROM
          real_estate_properties
        WHERE
          physical_property_id = $1
          AND annual = $3
          AND (
            annual = false
            OR year IN ($2, $4)
          )
          AND deleted_at IS NULL
        ORDER BY
          year = $2 DESC
        LIMIT
          1
      ;`,
      values: [physicalPropertyId, year, annual, fallbackYear],
    });

    if (results.rowCount === 0) {
      throw new NotFoundError({
        message:
          "O imóvel não foi encontrado no exercício solicitado nem no cadastro do ano corrente.",
        action:
          "Confira o código físico informado e verifique se o imóvel está cadastrado.",
      });
    }

    return results.rows[0]!;
  }
}

async function findAllByCtmAndYear(ctm: string, year: number, annual: boolean) {
  const propertiesFound = await runSelectQuery(ctm, year, annual);

  return propertiesFound;

  async function runSelectQuery(ctm: string, year: number, annual: boolean) {
    const results = await database.query<RealEstateProperty>({
      text: `
        SELECT
          *
        FROM
          real_estate_properties
        WHERE
          regexp_replace(ctm, '[^0-9]', '', 'g') = regexp_replace($1, '[^0-9]', '', 'g')
          AND annual = $3
          AND (
            annual = false
            OR year = $2
          )
          AND deleted_at IS NULL
        ORDER BY
          physical_registration
      ;`,
      values: [ctm, year, annual],
    });

    return results.rows;
  }
}

const realEstateProperty = {
  create,
  findOneByPhysicalPropertyIdAndYear,
  findAllByCtmAndYear,
  createImport,
  addImportChunk,
  finalizeImport,
  cancelImport,
  list,
  findOneById,
  update,
  delete: deleteProperty,
  deleteMany,
};

export default realEstateProperty;
