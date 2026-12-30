import type { RealEstatePropertyItem } from "@/lib/client/api.ts";
import {
  MASKS,
  parsePropertyField,
  SECTIONS,
  toPropertyForm,
  toPropertyPayload,
  type PropertyField,
} from "@/lib/client/real-estate-property-form.ts";

const FIELD: PropertyField = {
  name: "land_area",
  label: "Área",
  width: "half",
};

describe("lib/client/real-estate-property-form.ts", () => {
  describe(".parsePropertyField()", () => {
    test.each([
      ["registration", "12123451234123", "12.12345.1234.123"],
      ["ctm", "12.12345.1234", "12123451234"],
      ["decimal", "10,5", 10.5],
      ["integer", "7", 7],
      [undefined, " Rua A ", "Rua A"],
      [undefined, " ", null],
    ] as const)("%s aceita '%s'", (type, text, value) => {
      expect(parsePropertyField({ ...FIELD, type }, text)).toEqual({ value });
    });

    test.each([
      ["registration", "12.12345.1234.1"],
      ["ctm", "12.12345.123"],
      ["decimal", "10,555"],
      ["decimal", "abc"],
      ["integer", "1.5"],
      ["integer", "-1"],
    ] as const)("%s recusa '%s'", (type, text) => {
      expect(parsePropertyField({ ...FIELD, type }, text)).toHaveProperty(
        "error",
      );
    });

    test("Com um campo obrigatório vazio", () => {
      expect(parsePropertyField({ ...FIELD, required: true }, " ")).toEqual({
        error: "Preencha o campo Área.",
      });
    });
  });

  test.each([
    ["777", "777"],
    ["123.00", "123"],
    // Gravado errado antes: aparece como está, e o formulário pede a correção.
    ["7.77", "7.77"],
    [null, ""],
  ])("Mostra o número %s como '%s'", (property_number, text) => {
    const record = { property_number } as RealEstatePropertyItem;

    expect(toPropertyForm(record).property_number).toBe(text);
  });

  test("O número da casa vai inteiro, sem virar centavos", () => {
    const { name, type } = SECTIONS.flatMap(({ fields }) => fields).find(
      (field) => field.name === "property_number",
    )!;

    expect(MASKS[type!]).toBeUndefined();
    expect(
      toPropertyPayload({ ...toPropertyForm(), [name]: "777" }),
    ).toMatchObject({ property_number: 777 });
  });

  test("Com os campos vazios enviados como `null` e o cadastro anual", () => {
    const payload = toPropertyPayload({ ...toPropertyForm(), annual: true });

    expect(payload.annual).toBe(true);
    expect(payload).toMatchObject({ land_area: null, ctm: null });
  });
});
