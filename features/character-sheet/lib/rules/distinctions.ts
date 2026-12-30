import {
  akzathInnerConcepts,
  akzathOuterConcepts,
} from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/exegete-of-akzath.ts";
import {
  DISTINCTION_MINIMUM_LEVEL,
  distinctionPowers,
  distinctions,
  type DistinctionEffects,
  type DistinctionPower,
} from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";
import type { AttributeModifiers } from "@/features/character-sheet/lib/rules/data/attributes.ts";
import type { SkillBonuses } from "@/features/character-sheet/lib/rules/data/skills.ts";
import type {
  OwnedPower,
  PowerChoiceOptions,
  ProgressionLevel,
} from "./progression.ts";

export { DISTINCTION_MINIMUM_LEVEL };

type DistinctionEffectsInput = {
  distinctionIds?: string[];
  distinctionPowerIds?: string[];
  attributes?: AttributeModifiers;
};

/**
 * Efeitos calculáveis das distinções: Marca da Distinção e poderes com efeito
 * passivo. Habilidades ativas e narrativas continuam descritivas.
 *
 * - skillBonuses: bônus fixos em perícias;
 * - skillAttributeBonuses: perícia → atributo somado (ex.: "soma seu Carisma");
 * - hitPoints / mana: bônus por poder da distinção (Evolução Espiritual).
 */
export function getDistinctionEffects({
  distinctionIds = [],
  distinctionPowerIds = [],
  attributes = {},
}: DistinctionEffectsInput = {}) {
  const result: {
    skillBonuses: SkillBonuses;
    skillAttributeBonuses: SkillBonuses;
    hitPoints: number;
    mana: number;
  } = {
    skillBonuses: {},
    skillAttributeBonuses: {},
    hitPoints: 0,
    mana: 0,
  };

  const addEffects = (effects: DistinctionEffects = {}, powerCount = 0) => {
    for (const [skillId, amount] of Object.entries(
      effects.skillBonuses || {},
    )) {
      result.skillBonuses[skillId] =
        (result.skillBonuses[skillId] || 0) + amount;
    }
    for (const [skillId, attributeId] of Object.entries(
      effects.skillAttributeBonuses || {},
    )) {
      result.skillAttributeBonuses[skillId] =
        (result.skillAttributeBonuses[skillId] || 0) +
        (attributes[attributeId] || 0);
    }
    if (effects.perDistinctionPower) {
      result.hitPoints +=
        (effects.perDistinctionPower.hitPoints || 0) * powerCount;
      result.mana += (effects.perDistinctionPower.mana || 0) * powerCount;
    }
  };

  for (const distinctionId of new Set(distinctionIds)) {
    addEffects(distinctions[distinctionId]?.mark?.effects);
  }

  const owned = new Set(distinctionPowerIds);
  for (const powerId of owned) {
    const power = distinctionPowers[powerId];
    if (!power || !distinctionIds.includes(power.distinctionId)) {
      continue;
    }
    const count = distinctionPowerIds.filter(
      (id) => distinctionPowers[id]?.distinctionId === power.distinctionId,
    ).length;
    addEffects(power.effects, count);
  }

  return result;
}

// Os conceitos externos formam um círculo na ordem em que estão listados.
const AKZATH_OUTER_ORDER = akzathOuterConcepts.map(([id]) => id);
const AKZATH_INNER_REQUIRES: Record<string, string> = Object.fromEntries(
  akzathInnerConcepts.map(([id, , outerId]) => [id, outerId]),
);

/**
 * Valida as escolhas repetíveis de uma distinção que tem regra de opção
 * (Exegeta do Akzath). `previousChoices` traz as escolhas anteriores do mesmo
 * personagem: [{id, options}].
 */
export function validateDistinctionPowerOptions(
  power: DistinctionPower | undefined,
  options: PowerChoiceOptions = {},
  previousChoices: readonly OwnedPower[] = [],
) {
  const rule = power?.optionRule;
  if (!rule) {
    return null;
  }

  const value = options[rule.key];
  if (!rule.choices.some(([id]) => id === value)) {
    return `Escolha ${rule.label.toLocaleLowerCase("pt-BR")} para ${power.name}.`;
  }

  const same = previousChoices.filter(({ id }) => id === power.id);
  if (same.length >= rule.maximum) {
    return `${power.name} pode ser escolhido no máximo ${rule.maximum} vezes.`;
  }
  if (same.some((choice) => choice.options?.[rule.key] === value)) {
    return `${power.name} exige conceitos diferentes.`;
  }

  if (rule.kind === "akzath-outer" && same.length > 0) {
    const index = AKZATH_OUTER_ORDER.indexOf(value as string);
    const adjacent = same.some((choice) => {
      const other = AKZATH_OUTER_ORDER.indexOf(
        choice.options?.[rule.key] as string,
      );
      const distance = Math.abs(index - other);
      return Math.min(distance, AKZATH_OUTER_ORDER.length - distance) === 1;
    });
    if (!adjacent) {
      return "Cada novo conceito do Círculo Externo deve ser adjacente a um que você já tenha.";
    }
  }

  if (rule.kind === "akzath-inner") {
    const requiredOuter = AKZATH_INNER_REQUIRES[value as string];
    const hasOuter = previousChoices.some(
      (choice) =>
        choice.id === "exegeta-circulo-externo" &&
        choice.options?.conceptId === requiredOuter,
    );
    if (!hasOuter) {
      return "Este conceito do Círculo Interno exige o conceito correspondente do Círculo Externo.";
    }
  }

  return null;
}

/**
 * A distinção é escolhida num nível (a partir do 5º) e vale daquele nível em
 * diante: `levels[i].distinctionId`. A primeira escolha da lista é a do
 * personagem; escolhas em níveis seguintes são ignoradas (e limpas ao escolher).
 */
export function getLevelDistinctionId(
  levels: readonly ProgressionLevel[] = [],
  index = levels.length - 1,
) {
  for (let position = 0; position <= index; position += 1) {
    if (levels[position]?.distinctionId) {
      return levels[position]!.distinctionId;
    }
  }

  return "";
}

// Distinção do personagem (lista com 0 ou 1 id), para quem espera `distinctionIds`.
export function getEffectiveDistinctionIds(
  levels: readonly ProgressionLevel[] = [],
) {
  const id = getLevelDistinctionId(levels);

  return id ? [id] : [];
}

// Nível (índice) em que a distinção foi escolhida; -1 se ainda não há.
export function getDistinctionChoiceIndex(
  levels: readonly ProgressionLevel[] = [],
) {
  return levels.findIndex((entry) => Boolean(entry?.distinctionId));
}

/**
 * Registra a distinção escolhida no nível `index`. Vale para todos os níveis
 * seguintes (o que vier depois é sobrescrito); vazio remove a escolha daquele
 * nível em diante. Poderes de outra distinção, já escolhidos de `index` em
 * diante, são limpos.
 */
export function setLevelDistinction(
  levels: readonly ProgressionLevel[],
  index: number,
  distinctionId: string,
): ProgressionLevel[] {
  return levels.map((entry, position) => {
    if (position < index) {
      return entry;
    }

    const rest = { ...entry };
    delete rest.distinctionId;
    const next =
      position === index && distinctionId ? { ...rest, distinctionId } : rest;
    const power = next.power;

    if (
      power?.type === "distinction" &&
      distinctionPowers[power.id]?.distinctionId !== distinctionId
    ) {
      return { ...next, power: undefined };
    }

    return next;
  });
}
