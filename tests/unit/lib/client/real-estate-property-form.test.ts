import {
  parsePropertyField,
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
      ["registration", "12.12345.1234.12", "1212345123412"],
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

  test("Com os campos vazios enviados como `null` e o cadastro anual", () => {
    const payload = toPropertyPayload({ ...toPropertyForm(), annual: true });

    expect(payload.annual).toBe(true);
    expect(payload).toMatchObject({ land_area: null, ctm: null });
  });
});
