import { getCertificateDiscountPercentage } from "@/lib/shared/certificate-discount.js";

describe("lib/shared/certificate-discount.js", () => {
  describe(".getCertificateDiscountPercentage()", () => {
    test.each([
      [{ owner_rg: "123", land_area: 500 }, 50],
      [{ owner_rg: "123", land_area: 500.01 }, 30],
      [{ owner_rg: "123", land_area: 1000 }, 30],
      [{ owner_rg: "123", land_area: 1000.01 }, 0],
      [{ owner_rg: null, land_area: 100 }, 0],
    ])("Com %j, o desconto é de %i%%", (record, expected) => {
      expect(getCertificateDiscountPercentage(record)).toBe(expected);
    });
  });
});
