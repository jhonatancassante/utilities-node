import { racePowers } from "./data/race-powers.js";
import { races } from "./data/races.js";
import { skills } from "./data/skills.js";
import { spells } from "./data/spells/index.js";

// Poderes de raça escolhidos por opção (maravilhas mecânicas, bênçãos de
// Kallyadranoch, talentos do bando). Na criação saem de `raceSelections`; nos
// níveis seguintes entram no lugar de um poder de classe, uma vez por patamar.

export const RACE_POWER_TIERS = Object.freeze([
  { id: "beginner", fromLevel: 1, toLevel: 4 },
  { id: "veteran", fromLevel: 5, toLevel: 10 },
  { id: "champion", fromLevel: 11, toLevel: 16 },
  { id: "legend", fromLevel: 17, toLevel: 20 },
]);

export const getRacePowerTier = (level) =>
  RACE_POWER_TIERS.find(
    ({ fromLevel, toLevel }) => level >= fromLevel && level <= toLevel,
  )?.id;

export function getRaceTierChoiceId(raceId) {
  return races[raceId]?.tierPowerChoice || null;
}

// Poderes que a raça oferece (ids), na ordem do catálogo da raça.
export function getRacePowerPool(raceId) {
  const choiceId = getRaceTierChoiceId(raceId);
  return choiceId ? races[raceId].choices[choiceId] : [];
}

function toList(value) {
  if (Array.isArray(value)) {
    return value.filter(Boolean);
  }
  return value ? [value] : [];
}

// Poderes de raça escolhidos na criação.
export function getCreationRacePowerIds(raceId, raceChoices = {}) {
  const choiceId = getRaceTierChoiceId(raceId);
  return choiceId ? toList(raceChoices?.[choiceId]) : [];
}

// Pré-requisitos que ainda faltam a um poder de raça.
export function getRacePowerMissingRequirements(
  power,
  { ownedIds = [], energySource } = {},
) {
  const missing = [];

  for (const requiredId of power.requires?.powers || []) {
    if (!ownedIds.includes(requiredId)) {
      missing.push(racePowers[requiredId]?.name || requiredId);
    }
  }

  if (
    power.requires?.energySource &&
    power.requires.energySource !== energySource
  ) {
    missing.push(
      `Fonte de Energia (${ENERGY_SOURCE_NAMES[power.requires.energySource]})`,
    );
  }

  return missing;
}

const ENERGY_SOURCE_NAMES = Object.freeze({
  alchemical: "alquímica",
  elemental: "elemental",
  sacred: "sagrada",
  steam: "vapor",
});

// Confere as informações extras de um poder (perícia, magia, opção fixa).
export function validateRacePowerOptions(power, options = {}) {
  for (const spec of power.options || []) {
    const value = options?.[spec.key];

    if (typeof value !== "string" || !value) {
      return `Complete as informações de ${power.name}.`;
    }

    if (spec.kind === "skill" && !skills[value]) {
      return `Escolha uma perícia válida para ${power.name}.`;
    }

    if (spec.kind === "choice" && !spec.values.includes(value)) {
      return `Escolha uma opção válida para ${power.name}.`;
    }

    if (spec.kind === "spell") {
      const spell = spells.find(
        ({ id, circle, type }) =>
          id === value &&
          circle === spec.circle &&
          (!spec.spellType || type === spec.spellType),
      );

      if (!spell) {
        return `Escolha uma magia válida para ${power.name}.`;
      }
    }
  }

  return null;
}

/**
 * Valida a escolha de um poder de raça no lugar de um poder de classe.
 *
 * @returns {string|null} mensagem de erro, ou null quando a escolha vale.
 */
export function validateLevelRacePower({
  raceId,
  raceChoices = {},
  choice,
  previousChoices = [],
  characterLevel,
}) {
  const choiceId = getRaceTierChoiceId(raceId);
  const power = racePowers[choice?.id];

  if (!choiceId) {
    return "Esta raça não tem poderes para escolher no lugar de um poder de classe.";
  }

  if (!power || !getRacePowerPool(raceId).includes(power.id)) {
    return "O poder escolhido não pertence à raça do personagem.";
  }

  const tier = getRacePowerTier(characterLevel);
  if (previousChoices.some((previous) => previous.tier === tier)) {
    return "Só é possível escolher um poder de raça por patamar.";
  }

  const ownedIds = [
    ...getCreationRacePowerIds(raceId, raceChoices),
    ...previousChoices.map(({ id }) => id),
  ];

  if (!power.repeatable && ownedIds.includes(power.id)) {
    return `${power.name} já foi escolhido.`;
  }

  const missing = getRacePowerMissingRequirements(power, {
    ownedIds,
    energySource: raceChoices?.energySource,
  });
  if (missing.length > 0) {
    return `Pré-requisitos não atendidos para ${power.name}: ${missing.join(", ")}.`;
  }

  return validateRacePowerOptions(power, choice.options);
}

/**
 * Soma o que o motor calcula dos poderes de raça escolhidos.
 *
 * @param {{id: string, options?: object}[]} owned poderes (criação e níveis)
 */
export function getRacePowerEffects(owned = []) {
  const result = {
    defenseBonus: 0,
    additionalMana: 0,
    flight: null,
    skillBonuses: {},
    loadAttribute: null,
    extraWornItem: 0,
  };

  for (const { id, options } of owned) {
    const effect = racePowers[id]?.effect;

    if (!effect) {
      continue;
    }

    result.defenseBonus += effect.defenseBonus || 0;
    result.additionalMana += effect.additionalMana || 0;
    result.extraWornItem += effect.extraWornItem || 0;
    result.flight ||= effect.flight || null;
    result.loadAttribute ||= effect.loadAttribute || null;

    if (effect.skillBonus && options?.[effect.skillBonus.option]) {
      const skillId = options[effect.skillBonus.option];
      result.skillBonuses[skillId] =
        (result.skillBonuses[skillId] || 0) + effect.skillBonus.bonus;
    }
  }

  return result;
}

// Poderes de raça de um personagem: os da criação (com as informações extras
// em `raceChoices.powerOptions`) e os escolhidos nos níveis.
export function collectOwnedRacePowers(
  raceId,
  raceChoices = {},
  levelChoices = [],
) {
  return [
    ...getCreationRacePowerIds(raceId, raceChoices).map((id) => ({
      id,
      options: raceChoices?.powerOptions?.[id] || {},
    })),
    ...levelChoices.map(({ id, options }) => ({ id, options: options || {} })),
  ];
}
