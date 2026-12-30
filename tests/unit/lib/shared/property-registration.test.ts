import { normalizeRegistration } from "@/lib/shared/property-registration.ts";

describe("lib/shared/property-registration.ts", () => {
  describe(".normalizeRegistration()", () => {
    test.each([
      ["1212345123401", "12.12345.1234.01"],
      ["121234512340123", "12.12345.1234.0123"],
      ["12.12345.1234.01", "12.12345.1234.01"],
      ["001.002.001", "001.002.001"],
      ["12123451234", "12123451234"],
    ])("%s vira %s", (value, expected) => {
      expect(normalizeRegistration(value)).toBe(expected);
    });
  });
});
