import {
  CALCULATION_FIELDS,
  EDITABLE_FIELDS,
  toCertificatePayload,
  validateCertificateForm,
} from "@/lib/client/certificate-form.js";

const FORM = {
  applicant_name: " Maria ",
  purpose: "Escritura",
  protocol_number: "",
  protocol_year: "2026",
  physical_property_id: "10",
  year: "2026",
  is_updated: false,
  owner_rg: "",
  observations: " ",
  validity_days: "30",
};

describe("lib/client/certificate-form.js", () => {
  test("Trocar o RG exige recalcular: ele define o desconto", () => {
    expect(CALCULATION_FIELDS).toContain("owner_rg");
  });

  test("Aceita um formulário válido e converte para os tipos da API", () => {
    const fields = [...EDITABLE_FIELDS, ...CALCULATION_FIELDS];

    expect(validateCertificateForm(FORM, fields)).toEqual({});
    expect(toCertificatePayload(FORM, fields)).toEqual({
      applicant_name: "Maria",
      purpose: "Escritura",
      protocol_number: null,
      protocol_year: 2026,
      physical_property_id: 10,
      year: 2026,
      is_updated: false,
      owner_rg: null,
      observations: null,
      validity_days: 30,
    });
  });

  test.each([
    ["applicant_name", "  ", "Informe o nome do requerente."],
    ["year", "10000", "Informe um exercício entre 1 e 9999."],
    ["protocol_year", "1899", "Informe um ano de protocolo entre 1900 e 9999."],
    ["validity_days", "0", "Informe uma validade de pelo menos 1 dia."],
    ["physical_property_id", "1.5", "Informe um código físico válido."],
  ])("Aponta o erro de %s = '%s'", (name, value, message) => {
    expect(validateCertificateForm({ ...FORM, [name]: value }, [name])).toEqual(
      { [name]: message },
    );
  });
});
