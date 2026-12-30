import database from "@/infra/database.ts";
import { NotFoundError, ValidationError } from "@/infra/errors.ts";
import findPage, {
  type PageQuery,
  parseIntegerParam,
} from "@/lib/server/find-page.ts";
import {
  type FieldRule,
  findRecordById,
  insertRecord,
  softDeleteMany,
  softDeleteRecord,
  updateRecord,
  validateRecordInput,
} from "@/lib/server/record-helpers.ts";
import type { UserRow } from "@/models/user.ts";

// Colunas `numeric`: o `pg` devolve como texto, para não perder casas decimais.
export type Certificate = {
  id: string;
  user_id: string | null;
  issuer_name: string;
  issuer_position: string;
  protocol_number: number | null;
  protocol_year: number | null;
  applicant_name: string;
  year: number;
  purpose: string;
  physical_property_id: number;
  physical_registration: string;
  owner_name: string;
  owner_rg: string | null;
  promissory_buyer: string;
  property_street: string;
  property_number: string | null;
  property_neighborhood: string;
  property_block: string | null;
  property_lots: string | null;
  property_complement: string | null;
  land_area: string;
  built_area: string;
  land_value: string;
  building_value: string;
  total_value: string;
  observations: string | null;
  validity_days: number;
  is_updated: boolean | null;
  deleted_at: Date | null;
  created_at: Date;
  updated_at: Date;
};

const NOT_FOUND_MESSAGE = "A certidão informada não foi encontrada.";

// Limite das colunas numeric(12, 2).
const AMOUNT = { type: "number", min: 0, max: 9999999999.99 } as const;

const FIELD_RULES: Record<string, FieldRule & { required?: boolean }> = {
  protocol_number: { type: "integer", nullable: true },
  protocol_year: {
    type: "integer",
    nullable: true,
    min: 1900,
    max: 9999,
  },
  applicant_name: { type: "string", required: true, maxLength: 150 },
  year: { type: "integer", min: 1, max: 9999 },
  purpose: { type: "string", required: true, maxLength: 50 },
  physical_property_id: { type: "integer", required: true, min: 1 },
  physical_registration: { type: "string", required: true },
  owner_name: { type: "string", required: true, maxLength: 150 },
  promissory_buyer: { type: "string", required: true, maxLength: 150 },
  property_street: { type: "string", required: true, maxLength: 150 },
  property_number: { type: "number", min: 0, nullable: true },
  property_neighborhood: {
    type: "string",
    required: true,
    maxLength: 70,
  },
  property_block: { type: "string", nullable: true, maxLength: 20 },
  property_lots: { type: "string", nullable: true, maxLength: 20 },
  property_complement: { type: "string", nullable: true, maxLength: 150 },
  owner_rg: { type: "string", nullable: true, maxLength: 20 },
  land_area: { ...AMOUNT, required: true },
  built_area: { ...AMOUNT, required: true },
  land_value: { ...AMOUNT, required: true },
  building_value: { ...AMOUNT, required: true },
  total_value: { ...AMOUNT, required: true },
  observations: { type: "string", nullable: true, maxLength: 150 },
  validity_days: { type: "integer", min: 1, max: 3650 }, // 10 anos
  // Emitida pelo cadastro atualizado (true) ou pelo lançamento anual (false).
  is_updated: { type: "boolean" },
};

// Os valores calculados e os dados do imóvel não mudam depois da emissão.
const EDITABLE_FIELDS = [
  "applicant_name",
  "purpose",
  "protocol_number",
  "protocol_year",
  "observations",
  "validity_days",
];

function validateInput(
  inputValues: unknown,
  options: { requiredFields?: string[]; allowedFields?: string[] },
) {
  return validateRecordInput(inputValues, {
    rules: FIELD_RULES,
    objectError: {
      message: "Os dados da certidão devem ser enviados em um objeto.",
      action: "Envie um objeto com os campos da certidão.",
    },
    missingAction: "Preencha os dados obrigatórios da certidão.",
    ...options,
  });
}

// Certidões antigas podem ter só um dos dois: a conferência é na gravação deles.
function validateProtocol(values: Record<string, unknown>) {
  if ((values.protocol_number == null) !== (values.protocol_year == null)) {
    throw new ValidationError({
      message: "O número e o ano do protocolo devem ser informados juntos.",
      action: "Informe os dois ou deixe os dois em branco.",
    });
  }
}

async function create(inputValues: unknown, userId: string) {
  const certificate = validateInput(inputValues, {
    requiredFields: Object.keys(FIELD_RULES).filter(
      (field) => FIELD_RULES[field]!.required,
    ),
  });
  validateProtocol(certificate);
  await runSelectPropertyQuery(certificate.physical_property_id);
  const issuer = await runSelectIssuerQuery(userId);

  return insertRecord<Certificate>("certificates", {
    user_id: userId,
    issuer_name: issuer.name,
    issuer_position: issuer.position,
    ...certificate,
  });

  async function runSelectPropertyQuery(physicalPropertyId: unknown) {
    const results = await database.query<{ physical_property_id: number }>({
      text: `
        SELECT
          physical_property_id
        FROM
          real_estate_properties
        WHERE
          physical_property_id = $1
          AND deleted_at IS NULL
        LIMIT
          1
      ;`,
      values: [physicalPropertyId],
    });

    if (results.rowCount === 0) {
      throw new NotFoundError({
        message:
          "O código físico do imóvel vinculado à certidão não foi encontrado.",
        action: "Informe um código físico de imóvel cadastrado e ativo.",
      });
    }

    return results.rows[0]!;
  }

  async function runSelectIssuerQuery(userId: string) {
    const results = await database.query<Pick<UserRow, "name" | "position">>({
      text: `
        SELECT
          name,
          position
        FROM
          users
        WHERE
          id = $1
        LIMIT
          1
      ;`,
      values: [userId],
    });

    if (results.rowCount === 0) {
      throw new NotFoundError({
        message:
          "O usuário responsável pela emissão da certidão não foi encontrado.",
        action: "Verifique a conta utilizada para emitir a certidão.",
      });
    }

    return results.rows[0]!;
  }
}

// `query`: page, page_size, sort, direction, search e year.
async function list(query: PageQuery = {}) {
  const conditions: (string | [string, unknown])[] = ["deleted_at IS NULL"];
  if (query.year !== undefined) {
    conditions.push(["year = ?", parseIntegerParam("year", query.year)]);
  }

  const page = await findPage<Certificate>({
    from: "certificates",
    conditions,
    searchColumns: [
      "protocol_number",
      "protocol_year",
      "applicant_name",
      "physical_property_id",
      "physical_registration",
      "owner_name",
    ],
    sortColumns: Object.fromEntries(
      [...Object.keys(FIELD_RULES), "created_at"].map((field) => [
        field,
        field,
      ]),
    ),
    defaultOrder:
      "year DESC, protocol_year DESC NULLS LAST, protocol_number DESC NULLS LAST, created_at DESC, id",
    query,
  });
  const years = await runSelectYearsQuery();

  return { ...page, years };

  async function runSelectYearsQuery() {
    const results = await database.query<{ year: number }>({
      text: `
        SELECT
          DISTINCT year
        FROM
          certificates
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
  return findRecordById<Certificate>("certificates", id, NOT_FOUND_MESSAGE);
}

async function update(id: unknown, inputValues: unknown) {
  const values = validateInput(inputValues, {
    allowedFields: EDITABLE_FIELDS,
  });
  if ("protocol_number" in values || "protocol_year" in values) {
    validateProtocol({ ...(await findOneById(id)), ...values });
  }
  return updateRecord<Certificate>(
    "certificates",
    id,
    values,
    NOT_FOUND_MESSAGE,
  );
}

async function deleteCertificate(id: unknown) {
  return softDeleteRecord<Certificate>("certificates", id, NOT_FOUND_MESSAGE);
}

async function deleteMany(ids: unknown) {
  return softDeleteMany<Certificate>("certificates", ids, {
    selectionLabel: "certidões",
    notFoundMessage:
      "Uma ou mais certidões selecionadas não foram encontradas ou já foram excluídas.",
    notFoundAction: "Atualize a listagem e confira os registros selecionados.",
  });
}

const certificate = {
  create,
  list,
  findOneById,
  update,
  delete: deleteCertificate,
  deleteMany,
};

export default certificate;
