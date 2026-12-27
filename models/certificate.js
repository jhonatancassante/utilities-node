import database from "@/infra/database.js";
import { NotFoundError } from "@/infra/errors.js";
import findPage, { parseIntegerParam } from "@/lib/server/find-page.js";
import {
  findRecordById,
  insertRecord,
  softDeleteMany,
  softDeleteRecord,
  updateRecord,
  validateRecordInput,
} from "@/lib/server/record-helpers.js";

const NOT_FOUND_MESSAGE = "A certidão informada não foi encontrada.";

// Limite das colunas numeric(12, 2).
const AMOUNT = { type: "number", min: 0, max: 9999999999.99 };

const FIELD_RULES = {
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

function validateInput(inputValues, options) {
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

async function create(inputValues, userId) {
  const certificate = validateInput(inputValues, {
    requiredFields: Object.keys(FIELD_RULES).filter(
      (field) => FIELD_RULES[field].required,
    ),
  });
  await runSelectPropertyQuery(certificate.physical_property_id);
  const issuer = await runSelectIssuerQuery(userId);

  return insertRecord("certificates", {
    user_id: userId,
    issuer_name: issuer.name,
    issuer_position: issuer.position,
    ...certificate,
  });

  async function runSelectPropertyQuery(physicalPropertyId) {
    const results = await database.query({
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

    return results.rows[0];
  }

  async function runSelectIssuerQuery(userId) {
    const results = await database.query({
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

    return results.rows[0];
  }
}

// `query`: page, page_size, sort, direction, search e year.
async function list(query = {}) {
  const conditions = ["deleted_at IS NULL"];
  if (query.year !== undefined) {
    conditions.push(["year = ?", parseIntegerParam("year", query.year)]);
  }

  const page = await findPage({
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
    const results = await database.query({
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

async function findOneById(id) {
  return findRecordById("certificates", id, NOT_FOUND_MESSAGE);
}

async function update(id, inputValues) {
  const values = validateInput(inputValues, {
    allowedFields: EDITABLE_FIELDS,
  });
  return updateRecord("certificates", id, values, NOT_FOUND_MESSAGE);
}

async function deleteCertificate(id) {
  return softDeleteRecord("certificates", id, NOT_FOUND_MESSAGE);
}

async function deleteMany(ids) {
  return softDeleteMany("certificates", ids, {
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
