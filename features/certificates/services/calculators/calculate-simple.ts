import { ValidationError } from "@/infra/errors.ts";
import {
  type BuildingLevel,
  type BuildingType,
  type NumericField,
  SECTOR_FIELDS,
} from "@/lib/shared/assessed-value-fields.ts";
import type { AssessedValue } from "@/models/assessed-value.ts";
import type { RealEstateProperty } from "@/models/real-estate-property.ts";

type CalculationProperty = Pick<
  RealEstateProperty,
  | "land_sector"
  | "land_area"
  | "built_area"
  | "construction_type"
  | "points"
  | "ideal_fraction"
>;

const CONSTRUCTION_TYPES: Record<number, BuildingType> = {
  10: "residential",
  11: "commercial",
  12: "industrial",
  13: "commercial",
  14: "commercial",
};

function getConstructionCategory(constructionType: number | null | undefined) {
  if (
    constructionType === null ||
    constructionType === undefined ||
    constructionType === 0
  ) {
    return null;
  }
  const category = CONSTRUCTION_TYPES[constructionType];
  if (!category) {
    throw new ValidationError({
      message:
        "O tipo de construção do imóvel não possui uma classificação válida.",
      action: "Revise o tipo de construção no cadastro do imóvel.",
    });
  }
  return category;
}

function getPropertyClassification(
  points: number | null | undefined,
  year: number,
  category: BuildingType,
): BuildingLevel {
  if (points == null || !Number.isInteger(points) || points <= 0) {
    throw new ValidationError({
      message:
        "A pontuação do imóvel é necessária para calcular o valor da construção.",
      action:
        "Informe uma pontuação válida no cadastro do imóvel e tente novamente.",
    });
  }

  if (year <= 2015) {
    if (points <= 35) {
      return "precarious";
    }
    if (points <= 45) {
      return "simple";
    }
    if (points <= 65) {
      return "regular";
    }
    if (points <= 95) {
      return "medium";
    }
    if (points <= 140) {
      return "good";
    }
    return "sophisticated";
  }

  if (category === "residential") {
    if (points <= 35) {
      return "precarious";
    }
    if (points <= 45) {
      return "simple";
    }
    if (points <= 95) {
      return "medium";
    }
    if (points <= 140) {
      return "good";
    }
    return "sophisticated";
  }

  if (points <= 45) {
    return "simple";
  }
  if (points <= 95) {
    return "medium";
  }
  return "good";
}

// `toPrecision` desfaz o erro do ponto flutuante antes de arredondar: 170,75 ×
// 10,02 = 1710,915 vira 1710,92, e não 1710,91.
function roundMoney(value: number) {
  return Math.round(Number((value * 100).toPrecision(15))) / 100;
}

function calculateSimple(
  property: CalculationProperty,
  assessedValues: Partial<Record<NumericField, AssessedValue[NumericField]>>,
  requestedYear: number,
) {
  const landColumn = SECTOR_FIELDS.find(
    (field) => field === "sector_" + property.land_sector,
  );
  if (!landColumn) {
    throw new ValidationError({
      message:
        "O setor do terreno não possui uma coluna de valor venal correspondente.",
      action: "Revise o setor do terreno no cadastro do imóvel.",
    });
  }

  const landPrice = assessedValues[landColumn];
  if (landPrice === null || landPrice === undefined) {
    throw new ValidationError({
      message: `O valor venal do terreno para o setor ${property.land_sector} não está cadastrado em ${requestedYear}.`,
      action: "Revise a tabela de valores venais do exercício solicitado.",
    });
  }

  const builtArea = Number(property.built_area || 0);
  let buildingPrice = 0;

  if (
    builtArea > 0 &&
    property.construction_type !== null &&
    property.construction_type !== undefined
  ) {
    const category = getConstructionCategory(property.construction_type);
    if (category) {
      const classification = getPropertyClassification(
        property.points,
        requestedYear,
        category,
      );
      const buildingColumn: NumericField = `${category}_${classification}`;
      const configuredPrice = assessedValues[buildingColumn];
      if (configuredPrice === null || configuredPrice === undefined) {
        throw new ValidationError({
          message: `O valor venal da construção (${buildingColumn}) não está cadastrado em ${requestedYear}.`,
          action: "Revise a tabela de valores venais do exercício solicitado.",
        });
      }
      buildingPrice = Number(configuredPrice);
    }
  }

  const landValue = Number(landPrice) * Number(property.ideal_fraction || 0);
  const buildingValue = buildingPrice * builtArea;

  return {
    land_value: roundMoney(landValue),
    building_value: roundMoney(buildingValue),
  };
}

export {
  calculateSimple,
  getConstructionCategory,
  getPropertyClassification,
  roundMoney,
};
