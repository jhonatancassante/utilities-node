// Regras do formulário da certidão, sem depender da tela.

export type CertificateFormValues = Record<string, string | boolean>;

export const PROPERTY_FIELDS = ["physical_property_id", "year"];
// Únicos campos que ainda mudam depois da emissão.
export const EDITABLE_FIELDS = [
  "applicant_name",
  "purpose",
  "protocol_number",
  "protocol_year",
  "observations",
  "validity_days",
];
// Mudar um destes exige recalcular: o RG dá direito ao desconto.
export const CALCULATION_FIELDS = [
  ...PROPERTY_FIELDS,
  "is_updated",
  "owner_rg",
];

const REQUIRED_MESSAGES: Record<string, string> = {
  applicant_name: "Informe o nome do requerente.",
  purpose: "Informe a finalidade da certidão.",
  physical_property_id: "Informe o código físico do imóvel.",
  year: "Informe o exercício da certidão.",
  validity_days: "Informe a validade da certidão.",
};
// O protocolo sai na certidão como 12/2026: um sem o outro não aparece.
const PROTOCOL_PAIRS: Record<string, { other: string; message: string }> = {
  protocol_number: {
    other: "protocol_year",
    message: "Informe também o número do protocolo.",
  },
  protocol_year: {
    other: "protocol_number",
    message: "Informe também o ano do protocolo.",
  },
};
const NUMBER_RULES: Record<
  string,
  { min: number; max?: number; message: string }
> = {
  physical_property_id: {
    min: 1,
    message: "Informe um código físico válido.",
  },
  year: { min: 1, max: 9999, message: "Informe um exercício entre 1 e 9999." },
  protocol_number: {
    min: 1,
    message: "Informe um número de protocolo válido.",
  },
  protocol_year: {
    min: 1900,
    max: 9999,
    message: "Informe um ano de protocolo entre 1900 e 9999.",
  },
  validity_days: {
    min: 1,
    max: 3650,
    message: "Informe uma validade entre 1 e 3650 dias.",
  },
};

// Devolve { campo: mensagem } com os campos de `fieldNames` que têm erro.
export function validateCertificateForm(
  form: CertificateFormValues,
  fieldNames: string[],
) {
  const errors: Record<string, string> = {};
  for (const name of fieldNames) {
    const text = String(form[name] ?? "").trim();
    const rule = NUMBER_RULES[name];
    const pair = PROTOCOL_PAIRS[name];
    if (!text) {
      if (REQUIRED_MESSAGES[name]) {
        errors[name] = REQUIRED_MESSAGES[name];
      } else if (pair && String(form[pair.other] ?? "").trim()) {
        errors[name] = pair.message;
      }
    } else if (rule) {
      const value = Number(text);
      if (
        !Number.isInteger(value) ||
        value < rule.min ||
        value > (rule.max ?? Infinity)
      ) {
        errors[name] = rule.message;
      }
    }
  }
  return errors;
}

// Textos do formulário nos tipos da API; os opcionais vazios viram `null`.
export function toCertificatePayload(
  form: CertificateFormValues,
  fieldNames: string[],
) {
  return Object.fromEntries(
    fieldNames.map((name) => {
      const value = form[name]!;
      if (typeof value === "boolean") {
        return [name, value];
      }
      const text = value.trim();
      return [name, text ? (NUMBER_RULES[name] ? Number(text) : text) : null];
    }),
  );
}
