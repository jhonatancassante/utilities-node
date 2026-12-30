import { getSuspensionEnd } from "@/lib/client/suspension.ts";

describe("lib/client/suspension.ts", () => {
  describe(".getSuspensionEnd()", () => {
    test.each([
      ["horas", new Date(2027, 0, 1, 23), 2, "hours", new Date(2027, 0, 2, 1)],
      ["dias", new Date(2027, 0, 31, 8), 1, "days", new Date(2027, 1, 1, 8)],
      [
        "meses",
        new Date(2027, 0, 15, 8),
        2,
        "months",
        new Date(2027, 2, 15, 8),
      ],
      [
        "mês mais curto",
        new Date(2027, 0, 31, 8),
        1,
        "months",
        new Date(2027, 1, 28, 8),
      ],
    ] as const)("Com %s", (_title, start, amount, unit, expected) => {
      expect(getSuspensionEnd(start, amount, unit)).toEqual(expected);
    });
  });
});
