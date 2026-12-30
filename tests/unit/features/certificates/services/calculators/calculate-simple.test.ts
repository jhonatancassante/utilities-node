import {
  calculateSimple as calculateSimpleTyped,
  getPropertyClassification,
  roundMoney,
} from "@/features/certificates/services/calculators/calculate-simple.ts";
import type { BuildingType } from "@/lib/shared/assessed-value-fields.ts";

// O banco devolve as medidas como texto; aqui, números deixam a conta à vista.
const calculateSimple = calculateSimpleTyped as unknown as (
  property: object,
  assessedValues: Record<string, number>,
  year: number,
) => ReturnType<typeof calculateSimpleTyped>;

describe("features/certificates/services/calculators/calculate-simple.ts", () => {
  describe(".getPropertyClassification()", () => {
    test.each<[number, BuildingType, number, string]>([
      [2015, "residential", 35, "precarious"],
      [2015, "commercial", 36, "simple"],
      [2015, "industrial", 46, "regular"],
      [2015, "residential", 66, "medium"],
      [2015, "commercial", 96, "good"],
      [2015, "industrial", 141, "sophisticated"],
      [2016, "residential", 35, "precarious"],
      [2016, "residential", 36, "simple"],
      [2016, "residential", 46, "medium"],
      [2016, "residential", 96, "good"],
      [2016, "residential", 141, "sophisticated"],
      [2016, "commercial", 45, "simple"],
      [2016, "industrial", 46, "medium"],
      [2016, "commercial", 96, "good"],
    ])(
      "Classificando %s, %s, %s pontos como %s",
      (year, category, points, expected) => {
        expect(getPropertyClassification(points, year, category)).toBe(
          expected,
        );
      },
    );
  });

  describe(".roundMoney()", () => {
    test.each([
      [170.75 * 10.02, 1710.92],
      [1.005, 1.01],
      [1.004, 1],
      [0.1 + 0.2, 0.3],
      [0, 0],
      [9999999999.985, 9999999999.99],
    ])("Arredonda %s para %s", (value, expected) => {
      expect(roundMoney(value)).toBe(expected);
    });
  });

  describe(".calculateSimple()", () => {
    test("Calculando o terreno com o setor especial 9a", () => {
      const result = calculateSimple(
        {
          land_sector: "9a",
          ideal_fraction: 0.5,
          built_area: 0,
          construction_type: null,
          points: null,
        },
        { sector_9a: 100 },
        2026,
      );

      expect(result).toEqual({
        land_value: 50,
        building_value: 0,
      });
    });

    test("Zerando a construção quando não há área construída", () => {
      const result = calculateSimple(
        {
          land_sector: "1",
          ideal_fraction: 0.5,
          built_area: 0,
          construction_type: 10,
          points: null,
        },
        { sector_1: 200 },
        2026,
      );

      expect(result).toEqual({
        land_value: 100,
        building_value: 0,
      });
    });

    test("Zerando a construção quando o tipo construtivo está vazio", () => {
      const result = calculateSimple(
        {
          land_sector: "1",
          ideal_fraction: 0.5,
          built_area: 100,
          construction_type: null,
          points: null,
        },
        { sector_1: 200 },
        2026,
      );

      expect(result).toEqual({
        land_value: 100,
        building_value: 0,
      });
    });

    test("Rejeitando cálculo quando falta pontuação para uma construção", () => {
      expect(() =>
        calculateSimple(
          {
            land_sector: "1",
            ideal_fraction: 0.5,
            built_area: 100,
            construction_type: 10,
            points: null,
          },
          { sector_1: 200 },
          2026,
        ),
      ).toThrow(
        "A pontuação do imóvel é necessária para calcular o valor da construção.",
      );
    });

    test("Rejeitando cálculo quando falta o valor venal do setor", () => {
      expect(() =>
        calculateSimple(
          {
            land_sector: "1",
            ideal_fraction: 0.5,
            built_area: 0,
            construction_type: null,
            points: null,
          },
          {},
          2026,
        ),
      ).toThrow(
        "O valor venal do terreno para o setor 1 não está cadastrado em 2026.",
      );
    });

    test("Calculando terreno e construção, com arredondamento em centavos", () => {
      const property = {
        land_sector: "1",
        ideal_fraction: 10.02,
        built_area: 100,
        construction_type: 10,
        points: 50,
      };
      const assessedValues = {
        sector_1: 170.75,
        residential_medium: 1000.01,
        residential_regular: 900,
      };

      expect(calculateSimple(property, assessedValues, 2026)).toEqual({
        land_value: 1710.92,
        building_value: 100001,
      });
      expect(
        calculateSimple(property, assessedValues, 2015).building_value,
      ).toBe(90000);
    });

    test.each([
      [
        "setor desconhecido",
        { land_sector: "99" },
        "O setor do terreno não possui uma coluna de valor venal correspondente.",
      ],
      [
        "tipo de construção desconhecido",
        { construction_type: 99 },
        "O tipo de construção do imóvel não possui uma classificação válida.",
      ],
      [
        "valor da construção não cadastrado",
        {},
        "O valor venal da construção (residential_medium) não está cadastrado em 2026.",
      ],
    ])("Rejeitando cálculo com %s", (_, changes, message) => {
      const property = {
        land_sector: "1",
        ideal_fraction: 0.5,
        built_area: 100,
        construction_type: 10,
        points: 50,
        ...changes,
      };

      expect(() => calculateSimple(property, { sector_1: 200 }, 2026)).toThrow(
        message,
      );
    });
  });
});
