import {
  DEFAULT_MONTHLY_QUOTA_MB,
  MAX_FILE_BYTES,
  getMonthlyQuotaBytes,
} from "@/configs/markitdown.js";

const MEGABYTE = 1024 * 1024;

describe("configs/markitdown.js", () => {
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

  describe("MAX_FILE_BYTES", () => {
    test("O arquivo máximo cabe na cota padrão", () => {
      expect(MAX_FILE_BYTES).toBe(100 * MEGABYTE);
      expect(MAX_FILE_BYTES).toBeLessThanOrEqual(
        DEFAULT_MONTHLY_QUOTA_MB * MEGABYTE,
      );
    });
  });
});
