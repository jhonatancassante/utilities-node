import { nameRules, required } from "@/lib/client/form-rules.ts";

describe("lib/client/form-rules.ts", () => {
  describe(".nameRules", () => {
    const message = "Informe um nome com até 150 caracteres.";

    test.each([
      ["com 150 caracteres", "a".repeat(150), true],
      ["com 151 caracteres", "a".repeat(151), message],
      [
        "com 150 caracteres e espaços nas pontas",
        `  ${"a".repeat(150)}  `,
        true,
      ],
      ["só com espaços", "   ", message],
    ])("Nome %s", (_description, value, expected) => {
      expect(nameRules.validate(value)).toBe(expected);
    });
  });

  describe(".required()", () => {
    test.each([
      ["só com espaços", "   ", "Informe o nome."],
      ["com texto entre espaços", " a ", true],
    ])("Valor %s", (_description, value, expected) => {
      expect(required("Informe o nome.").validate(value)).toBe(expected);
    });
  });
});
