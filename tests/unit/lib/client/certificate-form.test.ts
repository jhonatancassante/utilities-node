import {
  CALCULATION_FIELDS,
  EDITABLE_FIELDS,
  toCertificatePayload,
  validateCertificateForm,
} from "@/lib/client/certificate-form.ts";

const FORM = {
  applicant_name: " Maria ",
  purpose: "Escritura",
  protocol_number: "",
  protocol_year: "",
  physical_property_id: "10",
  year: "2026",
  is_updated: false,
  owner_rg: "",
  observations: " ",
  validity_days: "30",
};

const FIELDS = [...EDITABLE_FIELDS, ...CALCULATION_FIELDS];

describe("lib/client/certificate-form.ts", () => {
  describe(".validateCertificateForm()", () => {
    test.each([
      ["applicant_name", "  ", "Informe o nome do requerente."],
      ["year", "10000", "Informe um exercício entre 1 e 9999."],
      [
        "protocol_year",
        "1899",
        "Informe um ano de protocolo entre 1900 e 9999.",
      ],
      ["validity_days", "", "Informe a validade da certidão."],
      ["validity_days", "0", "Informe uma validade entre 1 e 3650 dias."],
      ["validity_days", "3651", "Informe uma validade entre 1 e 3650 dias."],
      ["physical_property_id", "1.5", "Informe um código físico válido."],
    ])("Aponta o erro de %s = '%s'", (name, value, message) => {
      expect(
        validateCertificateForm({ ...FORM, [name]: value }, [name]),
      ).toEqual({ [name]: message });
    });

    test.each([
      [
        { protocol_number: "12" },
        { protocol_year: "Informe também o ano do protocolo." },
      ],
      [
        { protocol_year: "2026" },
        { protocol_number: "Informe também o número do protocolo." },
      ],
      [{ protocol_number: "12", protocol_year: "2026" }, {}],
    ])("Com o protocolo %j", (protocol, errors) => {
      expect(validateCertificateForm({ ...FORM, ...protocol }, FIELDS)).toEqual(
        errors,
      );
    });

    test("Com um formulário válido", () => {
      expect(validateCertificateForm(FORM, FIELDS)).toEqual({});
    });
  });

  describe(".toCertificatePayload()", () => {
    test("Converte para os tipos da API, com os opcionais vazios nulos", () => {
      expect(toCertificatePayload(FORM, FIELDS)).toEqual({
        applicant_name: "Maria",
        purpose: "Escritura",
        protocol_number: null,
        protocol_year: null,
        physical_property_id: 10,
        year: 2026,
        is_updated: false,
        owner_rg: null,
        observations: null,
        validity_days: 30,
      });
    });
  });
});
