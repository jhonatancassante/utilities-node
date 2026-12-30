import {
  AGE_BRACKETS,
  AGE_COMPLICATIONS,
  AGE_PHYSICAL_ATTRIBUTES,
  AGE_RACE_SCALES,
  type AgeComplication,
} from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/ages.ts";
import type { Attributes } from "@/features/character-sheet/lib/rules/data/attributes.ts";
import {
  generalPowers,
  type Power,
} from "@/features/character-sheet/lib/rules/data/general-powers.ts";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.ts";
import { getOriginEffects } from "./origin-effects.ts";

// Idades variadas (Heróis de Arton, pp. 288–291). Todas as funções recebem a
// faixa etária por id; a padrão é "jovem", que não altera a ficha.

export const DEFAULT_AGE_BRACKET = "young";

type AgeSelections = { ageBracket?: string; ageComplications?: string[] };

const bracketsById = Object.fromEntries(
  AGE_BRACKETS.map((bracket) => [bracket.id, bracket]),
);
const complicationsById = Object.fromEntries(
  AGE_COMPLICATIONS.map((complication) => [complication.id, complication]),
);

export const getAgeBracket = (id?: string) =>
  bracketsById[id || DEFAULT_AGE_BRACKET] || null;

export const getAgeComplication = (id: string) => complicationsById[id] || null;

// Intervalos de idade da raça. As raças longevas multiplicam os intervalos a
// partir de adulto; goblins e trogs multiplicam todos por 0,7.
export function getAgeRanges(raceId?: string) {
  const scale = AGE_RACE_SCALES[raceId!];
  const adultIndex = AGE_BRACKETS.findIndex(({ id }) => id === "adult");
  const minimums = AGE_BRACKETS.map(({ minAge }, index) =>
    scale && (!scale.fromAdult || index >= adultIndex)
      ? Math.round(minAge * scale.factor)
      : minAge,
  );

  return AGE_BRACKETS.map((bracket, index) => {
    const min = minimums[index]!;
    const max = index < minimums.length - 1 ? minimums[index + 1]! - 1 : null;

    return {
      id: bracket.id,
      name: bracket.name,
      min,
      max,
      label: max === null ? `${min}+ anos` : `${min} a ${max} anos`,
    };
  });
}

export function getAgeExtraLevels(ageBracket?: string) {
  return getAgeBracket(ageBracket)?.extraLevels || 0;
}

export function ageAllowsOrigin(ageBracket?: string) {
  return !getAgeBracket(ageBracket)?.noOrigin;
}

// Quantos benefícios de origem a faixa etária concede (padrão: dois).
export function getAgeOriginBenefitCount(ageBracket?: string) {
  return getAgeBracket(ageBracket)?.originBenefits || 2;
}

export function isAgeSmaller(ageBracket?: string) {
  return Boolean(getAgeBracket(ageBracket)?.smallerSize);
}

export function getBlockedAttributeIncreases(ageBracket?: string): string[] {
  return getAgeBracket(ageBracket)?.blockPhysicalIncrease
    ? [...AGE_PHYSICAL_ATTRIBUTES]
    : [];
}

export function applyAgeAttributeModifiers(
  attributes: Attributes,
  ageBracket?: string,
): Attributes {
  const modifiers = getAgeBracket(ageBracket)?.attributeModifiers || {};
  const result: Record<string, number> = { ...attributes };

  for (const [attribute, modifier] of Object.entries(modifiers)) {
    result[attribute] = (result[attribute] || 0) + modifier;
  }

  return result as Attributes;
}

// Complicações de idade exigidas. O adulto só recebe uma se escolher o poder
// de Já Vi Coisas.
export function getRequiredAgeComplications(
  ageBracket?: string,
  agePower = "",
) {
  const bracket = getAgeBracket(ageBracket);

  if (!bracket) {
    return 0;
  }

  return bracket.seenThings ? (agePower ? 1 : 0) : bracket.complications;
}

export function canChooseAgePower(ageBracket?: string) {
  return Boolean(getAgeBracket(ageBracket)?.seenThings);
}

/**
 * Valida a faixa etária, as complicações de idade e o poder de Já Vi Coisas.
 * `isPowerEligible` (opcional) confere os pré-requisitos do poder geral.
 */
export function validateAge(
  {
    ageBracket,
    ageComplications = [],
    agePower = "",
  }: AgeSelections & { agePower?: string } = {},
  { isPowerEligible }: { isPowerEligible?: (power: Power) => boolean } = {},
) {
  const errors: string[] = [];
  const bracket = getAgeBracket(ageBracket);

  if (!bracket) {
    return ["Escolha uma faixa etária válida."];
  }

  if (agePower) {
    if (!canChooseAgePower(bracket.id)) {
      errors.push("Só o adulto recebe o poder geral de Já Vi Coisas.");
    } else if (!generalPowers[agePower]) {
      errors.push("Escolha um poder geral válido para Já Vi Coisas.");
    } else if (isPowerEligible && !isPowerEligible(generalPowers[agePower])) {
      errors.push(
        "Os pré-requisitos do poder geral de Já Vi Coisas não foram atendidos.",
      );
    }
  }

  const required = getRequiredAgeComplications(bracket.id, agePower);

  if (ageComplications.some((id) => !complicationsById[id])) {
    errors.push("Escolha complicações de idade válidas.");
  } else if (new Set(ageComplications).size !== ageComplications.length) {
    errors.push("Não escolha a mesma complicação de idade mais de uma vez.");
  } else if (ageComplications.length !== required) {
    errors.push(
      required === 0
        ? "Esta faixa etária não recebe complicação de idade."
        : `Escolha ${required} complicação(ões) de idade para esta faixa etária.`,
    );
  }

  return errors;
}

/**
 * Efeitos numéricos da faixa etária e das complicações de idade, no formato de
 * `getOriginEffects` (somam-se aos demais com `combineOriginEffects`).
 */
export function getAgeEffects(
  { ageBracket, ageComplications = [] }: AgeSelections = {},
  { level = 1 } = {},
) {
  const result = getOriginEffects(null);
  const bracket = getAgeBracket(ageBracket);

  if (!bracket) {
    return result;
  }

  const add = (skillId: string, bonus: number) => {
    result.skillBonuses[skillId] = (result.skillBonuses[skillId] || 0) + bonus;
  };

  result.defenseBonus += bracket.effects.defenseBonus || 0;
  result.additionalMana += bracket.effects.additionalMana || 0;

  if (bracket.effects.savingThrows) {
    for (const skillId of ["fortitude", "reflexes", "will"]) {
      add(skillId, bracket.effects.savingThrows);
    }
  }

  for (const id of ageComplications) {
    const effects = complicationsById[id]?.effects;

    if (!effects) {
      continue;
    }

    result.hitPointsPerLevel += effects.hitPointsPerLevel || 0;
    result.movement += effects.movement || 0;
    result.additionalMana += (effects.manaPerLevel || 0) * Math.max(1, level);

    for (const [skillId, bonus] of Object.entries(effects.skillBonuses || {})) {
      add(skillId, bonus);
    }

    if (effects.attributeSkillPenalty) {
      const { attribute, except = [], amount } = effects.attributeSkillPenalty;

      for (const skill of Object.values(skills)) {
        if (skill.attribute === attribute && !except.includes(skill.id)) {
          add(skill.id, amount);
        }
      }
    }
  }

  return result;
}

// Entradas da ficha: a faixa etária (quando não é a padrão) e as complicações.
export function getAgeFeatureEntries({
  ageBracket,
  ageComplications = [],
  raceId,
}: AgeSelections & { raceId?: string } = {}) {
  const bracket = getAgeBracket(ageBracket);

  if (!bracket || bracket.id === DEFAULT_AGE_BRACKET) {
    return [];
  }

  const range = getAgeRanges(raceId).find(({ id }) => id === bracket.id);

  return [
    {
      id: `age-${bracket.id}`,
      name: `Faixa etária: ${bracket.name}`,
      description: `${range ? `${range.label}. ` : ""}${bracket.features
        .map(({ name, description }) => `${name}. ${description}`)
        .join(" ")}`.trim(),
    },
    ...(
      ageComplications
        .map((id) => complicationsById[id])
        .filter(Boolean) as AgeComplication[]
    ).map(({ id, name, description }) => ({
      id: `age-complication-${id}`,
      name: `Complicação de idade: ${name}`,
      description,
    })),
  ];
}
