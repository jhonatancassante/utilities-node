import { hasTwoDecimals, parseDecimal } from "@/lib/shared/decimal.ts";

describe("lib/shared/decimal.ts", () => {
  describe(".parseDecimal()", () => {
    test.each([
      ["1.234,56", 1234.56],
      ["1234,5", 1234.5],
      ["1234.56", 1234.56],
      ["12.50", 12.5],
      ["250", 250],
      ["0.500", 0.5],
      ["0,000", 0],
      ["1.234,500", 1234.5],
      ["1.234", NaN],
      ["1,500", NaN],
      ["1,500.00", NaN],
      ["12,3.4", NaN],
      ["1.2.3,5", NaN],
      ["1e3", NaN],
      ["", NaN],
      ["1.234.567", NaN],
      ["abc", NaN],
    ])("Lê %p como %p", (text, expected) => {
      expect(parseDecimal(text)).toBe(expected);
    });
  });

  describe(".hasTwoDecimals()", () => {
    test.each([
      [10, true],
      [0.29, true],
      [1.005, false],
      [NaN, false],
      [Infinity, false],
    ])("Com %p devolve %p", (number, expected) => {
      expect(hasTwoDecimals(number)).toBe(expected);
    });
  });
});
