import {
  DEFAULT_MONTHLY_QUOTA_MB,
  getMonthlyQuotaBytes,
} from "@/configs/markitdown.ts";

const MEGABYTE = 1024 * 1024;

describe("configs/markitdown.ts", () => {
  describe(".getMonthlyQuotaBytes()", () => {
    test("Sem valor configurado", () => {
      expect(getMonthlyQuotaBytes(undefined)).toBe(
        DEFAULT_MONTHLY_QUOTA_MB * MEGABYTE,
      );
    });

    test("Com valor válido em MB", () => {
      expect(getMonthlyQuotaBytes("500")).toBe(500 * MEGABYTE);
    });

    test("Com valor inválido", () => {
      expect(getMonthlyQuotaBytes("abc")).toBe(
        DEFAULT_MONTHLY_QUOTA_MB * MEGABYTE,
      );
      expect(getMonthlyQuotaBytes("-5")).toBe(
        DEFAULT_MONTHLY_QUOTA_MB * MEGABYTE,
      );
      expect(getMonthlyQuotaBytes("0")).toBe(
        DEFAULT_MONTHLY_QUOTA_MB * MEGABYTE,
      );
    });
  });
});
