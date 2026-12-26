import { parseDecimal } from "@/lib/shared/decimal.js";

describe("lib/shared/decimal.js", () => {
  test.each([
    ["1.234,56", 1234.56],
    ["1234,5", 1234.5],
    ["1234.56", 1234.56],
    ["12.50", 12.5],
    ["250", 250],
    ["1.234", NaN],
    ["1.234.567", NaN],
    ["abc", NaN],
  ])("lê %s como %s", (text, expected) => {
    expect(parseDecimal(text)).toBe(expected);
  });
});
