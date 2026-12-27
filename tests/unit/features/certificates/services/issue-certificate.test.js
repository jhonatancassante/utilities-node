import { jest } from "@jest/globals";

import issueCertificate from "@/features/certificates/services/issue-certificate.js";
import assessedValue from "@/models/assessed-value.js";
import certificate from "@/models/certificate.js";
import realEstateProperty from "@/models/real-estate-property.js";

const property = {
  id: "property-1",
  year: 2026,
  physical_property_id: 987654,
  physical_registration: "001.002.003",
  owner_name: "Dono do cadastro",
  land_area: "250.00",
  ideal_fraction: "250.00",
  built_area: "0",
  land_sector: 1,
  ctm: 10,
  ctm_count: 1,
};

let createSpy;
let findPropertySpy;

beforeEach(() => {
  createSpy = jest
    .spyOn(certificate, "create")
    .mockImplementation(async (values) => values);
  findPropertySpy = jest
    .spyOn(realEstateProperty, "findOneByPhysicalPropertyIdAndYear")
    .mockResolvedValue(property);
  jest
    .spyOn(assessedValue, "findOneByYear")
    .mockResolvedValue({ year: 2026, sector_1: "200.00" });
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("features/certificates/services/issue-certificate.js", () => {
  describe(".issueCertificate()", () => {
    test("Com valores e dono enviados por quem pediu, grava os do cadastro", async () => {
      await issueCertificate(
        {
          physical_property_id: 987654,
          year: 2026,
          applicant_name: "Requerente",
          owner_name: "Outro dono",
          land_value: 1,
          total_value: 1,
        },
        "user-1",
      );

      expect(createSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          applicant_name: "Requerente",
          owner_name: "Dono do cadastro",
          land_value: 50000,
          total_value: 50000,
          is_updated: true,
        }),
        "user-1",
      );
    });

    test("Com `is_updated` falso, calcula pelo lançamento anual", async () => {
      const issued = await issueCertificate(
        { physical_property_id: 987654, year: 2026, is_updated: false },
        "user-1",
      );

      expect(findPropertySpy).toHaveBeenCalledWith(
        987654,
        2026,
        expect.objectContaining({ annual: true }),
      );
      expect(issued.is_updated).toBe(false);
    });
  });
});
