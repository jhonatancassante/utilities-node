import { ValidationError } from "@/infra/errors.ts";
import assessedValue from "@/models/assessed-value.ts";
import realEstateProperty, {
  type RealEstateProperty,
} from "@/models/real-estate-property.ts";
import { normalizeRegistration } from "@/lib/shared/property-registration.ts";
import { getCertificateDiscountPercentage } from "@/lib/shared/certificate-discount.ts";
import {
  calculateSimple,
  roundMoney,
} from "@/features/certificates/services/calculators/calculate-simple.ts";

// Maior valor da coluna `integer` do Postgres; acima disso a consulta falha.
const MAX_INTEGER = 2147483647;

export type CalculationInput = {
  physical_property_id?: unknown;
  year?: unknown;
  owner_rg?: string | null;
  is_updated?: unknown;
};

function validateRequest(physicalPropertyId: number, requestedYear: number) {
  if (
    !Number.isInteger(physicalPropertyId) ||
    physicalPropertyId < 1 ||
    physicalPropertyId > MAX_INTEGER
  ) {
    throw new ValidationError({
      message: "O código físico do imóvel deve ser um número inteiro positivo.",
      action: "Informe um código físico válido.",
    });
  }
  if (
    !Number.isInteger(requestedYear) ||
    requestedYear < 1 ||
    requestedYear > 9999
  ) {
    throw new ValidationError({
      message: "O exercício da certidão deve ser um ano válido.",
      action: "Informe um exercício entre 1 e 9999.",
    });
  }
}

// Cadastros antigos podem ter a inscrição sem os pontos, o que mudaria a ordem.
function withRegistrationDots(property: RealEstateProperty) {
  return {
    ...property,
    physical_registration: normalizeRegistration(
      property.physical_registration,
    ),
  };
}

function sortPropertiesByRegistration(properties: RealEstateProperty[]) {
  return [...properties].sort((first, second) =>
    first.physical_registration.localeCompare(
      second.physical_registration,
      undefined,
      { numeric: true },
    ),
  );
}

function formatPhysicalRegistration(properties: RealEstateProperty[]) {
  const [first, ...remaining] = properties;
  return [
    first!.physical_registration,
    ...remaining.map((property) => property.physical_registration.slice(-2)),
  ].join("/");
}

function sum(values: number[]) {
  return roundMoney(values.reduce((total, value) => total + value, 0));
}

// O servidor roda em UTC: na noite de 31/12 ele já estaria no ano seguinte.
function getCurrentYear() {
  return Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Sao_Paulo",
      year: "numeric",
    }).format(new Date()),
  );
}

async function calculateVenalValue({
  physical_property_id,
  year,
  owner_rg: ownerRg = null,
  is_updated: isUpdated = true,
}: CalculationInput = {}) {
  // `validateRequest` recusa o que não for número inteiro.
  const physicalPropertyId = physical_property_id as number;
  const requestedYear = (year ?? getCurrentYear()) as number;
  validateRequest(physicalPropertyId, requestedYear);
  if (typeof isUpdated !== "boolean") {
    throw new ValidationError({
      message: "A opção Atualizado deve ser verdadeira ou falsa.",
      action:
        "Informe true para utilizar o cadastro atualizado ou false para utilizar o lançamento anual.",
    });
  }
  const annual = !isUpdated;

  const property = withRegistrationDots(
    await realEstateProperty.findOneByPhysicalPropertyIdAndYear(
      physicalPropertyId,
      requestedYear,
      { annual, fallbackYear: getCurrentYear() },
    ),
  );

  const ctmCount = Number(property.ctm_count);

  if (!Number.isInteger(ctmCount) || ctmCount < 1) {
    throw new ValidationError({
      message: `O CTM ${property.ctm} informa uma contagem inválida de ${property.ctm_count} cadastros vinculados.`,
      action:
        "Corrija a contagem de cadastros vinculados ao CTM antes de emitir a certidão.",
    });
  }

  const assessedValues = await assessedValue.findOneByYear(requestedYear);
  let properties = [property];

  if (ctmCount > 1) {
    const groupedProperties = (
      await realEstateProperty.findAllByCtmAndYear(
        property.ctm,
        property.year,
        annual,
      )
    ).map(withRegistrationDots);

    if (groupedProperties.length !== ctmCount) {
      throw new ValidationError({
        message: `O CTM ${property.ctm} informa ${property.ctm_count} cadastros vinculados, mas foram encontrados ${groupedProperties.length} cadastros ativos no exercício utilizado.`,
        action:
          "Revise os cadastros vinculados ao CTM antes de emitir a certidão.",
      });
    }

    const inconsistentCountProperties = groupedProperties.filter(
      (item) => Number(item.ctm_count) !== ctmCount,
    );

    if (inconsistentCountProperties.length > 0) {
      const registrations = inconsistentCountProperties
        .map(
          (item) =>
            `${item.physical_registration} (contagem ${item.ctm_count})`,
        )
        .join(", ");

      throw new ValidationError({
        message: `O CTM ${property.ctm} possui contagens divergentes entre os cadastros: ${registrations}.`,
        action:
          "Corrija a contagem de cadastros vinculados em todos os imóveis do CTM antes de emitir a certidão.",
      });
    }

    const invalidGroupingProperties = groupedProperties.filter(
      (item) => !["I", "P", "A"].includes(item.grouping),
    );

    if (invalidGroupingProperties.length > 0) {
      const registrations = invalidGroupingProperties
        .map(
          (item) =>
            `${item.physical_registration} (englobamento ${item.grouping})`,
        )
        .join(", ");

      throw new ValidationError({
        message: `O CTM ${property.ctm} possui valores inválidos no campo de englobamento: ${registrations}.`,
        action:
          "Corrija o englobamento para I, P ou A antes de emitir a certidão.",
      });
    }

    const allIndividual = groupedProperties.every(
      (item) => item.grouping === "I",
    );

    if (!allIndividual) {
      const sortedProperties = sortPropertiesByRegistration(groupedProperties);
      const mainProperties = sortedProperties.filter(
        (item) => item.grouping === "P",
      );
      const invalidProperties = sortedProperties.filter((item) => {
        const isMainRegistration = String(item.physical_registration)
          .replace(/\D/g, "")
          .endsWith("01");
        return isMainRegistration
          ? item.grouping !== "P"
          : item.grouping !== "A";
      });

      if (mainProperties.length !== 1 || invalidProperties.length > 0) {
        const invalidRegistrations = sortedProperties
          .filter((item) => invalidProperties.includes(item))
          .map(
            (item) =>
              `${item.physical_registration} (englobamento ${item.grouping})`,
          );

        if (mainProperties.length === 0) {
          invalidRegistrations.push("nenhum cadastro marcado como P");
        } else if (mainProperties.length > 1) {
          invalidRegistrations.push("mais de um cadastro marcado como P");
        }

        throw new ValidationError({
          message: `O CTM ${property.ctm} possui inconsistências no englobamento: ${invalidRegistrations.join(", ")}.`,
          action:
            "Todos os cadastros devem ser I ou, no caso de englobamento, o cadastro terminado em .01 deve ser P e todos os demais devem ser A.",
        });
      }

      const mainProperty = mainProperties[0]!;
      properties = [
        mainProperty,
        ...sortedProperties.filter((item) => item.id !== mainProperty.id),
      ];
    }
  }

  const calculated = properties.map((item) =>
    calculateSimple(item, assessedValues, requestedYear),
  );

  const totalBuiltArea = sum(
    properties.map((item) => Number(item.built_area || 0)),
  );
  const firstProperty = properties[0]!;
  const discount = getCertificateDiscountPercentage({
    owner_rg: ownerRg,
    land_area: firstProperty.land_area,
  });
  const discountFactor = 1 - discount / 100;

  const landValue = sum([
    sum(calculated.map((item) => item.land_value)) * discountFactor,
  ]);
  const buildingValue = sum([
    sum(calculated.map((item) => item.building_value)) * discountFactor,
  ]);

  return {
    year: requestedYear,
    physical_property_id: physicalPropertyId,
    physical_registration: formatPhysicalRegistration(properties),
    owner_name: firstProperty.owner_name,
    promissory_buyer:
      firstProperty.promissory_buyer || firstProperty.owner_name,
    property_street: firstProperty.property_street,
    property_number:
      firstProperty.property_number == null
        ? null
        : Number(firstProperty.property_number),
    property_neighborhood: firstProperty.property_neighborhood,
    property_block: firstProperty.property_block,
    property_lots: firstProperty.property_lots,
    property_complement: firstProperty.property_complement,
    owner_rg: ownerRg,
    land_area: Number(firstProperty.land_area),
    built_area: totalBuiltArea,
    land_value: landValue,
    building_value: buildingValue,
    total_value: sum([landValue, buildingValue]),
  };
}

export default calculateVenalValue;
