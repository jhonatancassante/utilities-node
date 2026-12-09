import { atlasOrigins } from "./data/books/atlas-de-arton/origins.js";
import { classFeatureDescriptions } from "./data/class-feature-descriptions.js";
import { classProgressions } from "./data/class-progressions.js";
import { classes } from "./data/classes.js";
import { generalPowers } from "./data/general-powers.js";
import { skills } from "./data/skills.js";
import { spells } from "./data/spells/index.js";
import { ATTRIBUTE_IDS } from "./constants.js";
import { canBorrowClassPower, parseClassPowerRef } from "./race-powers.js";
import { evaluateClassPowerRequirements } from "./class-powers.js";

// Origens regionais (Atlas de Arton): o motor aplica os efeitos numéricos de
// cada origem e valida as escolhas extras que ela exige. O restante do
// benefício fica descrito na ficha.

const regionalOriginsById = Object.freeze(
  Object.fromEntries(atlasOrigins.map((entry) => [entry.id, entry])),
);

export const TATTOO_OPTIONS = Object.freeze([
  { id: "defense", name: "+1 na Defesa" },
  { id: "spellResistance", name: "Resistência a magia +2" },
  { id: "spell", name: "Lançar uma magia de 1º círculo (Sabedoria)" },
]);

export const OUTSIDER_MODES = Object.freeze([
  { id: "ability", name: "Habilidade (você lança a magia)" },
  { id: "technology", name: "Tecnologia (item que deve ser empunhado)" },
]);

export const OUTSIDER_NATURES = Object.freeze([
  { id: "magic", name: "Efeito mágico" },
  { id: "mundane", name: "Efeito mundano" },
]);

export function getRegionalOrigin(originId) {
  return regionalOriginsById[originId] || null;
}

export function isRegionalOrigin(originId) {
  return Boolean(regionalOriginsById[originId]);
}

// Magias de 1º círculo que as origens permitem escolher.
export function getOriginSpellOptions(choice) {
  return spells.filter(
    ({ circle, type }) =>
      circle === 1 && (choice === "arcaneSpell" ? type === "arcane" : true),
  );
}

function circleOneSpell(spellId, { arcaneOnly = false } = {}) {
  return spells.find(
    ({ id, circle, type }) =>
      id === spellId && circle === 1 && (!arcaneOnly || type === "arcane"),
  );
}

// Perícias que a origem treina, já com as trocas permitidas quando o
// personagem já é treinado na perícia por outra fonte.
export function getOriginSkills(originId, selections = {}) {
  const origin = regionalOriginsById[originId];

  if (!origin) {
    return [];
  }

  const replacements = selections.skillReplacements || {};

  return origin.skills.map((skillId) => replacements[skillId] || skillId);
}

// Poderes que a origem registra no personagem: o benefício, os poderes
// concedidos e o poder geral escolhido (Cosmopolita).
export function getExpectedOriginPowers(originId, selections = {}) {
  const origin = regionalOriginsById[originId];

  if (!origin) {
    return [];
  }

  return [
    origin.id,
    ...(origin.effects.grantedPowers || []),
    ...(origin.choice === "generalPower" && selections.generalPower
      ? [selections.generalPower]
      : []),
  ];
}

// Estado inicial ao escolher a origem (perícias, poderes e Ofício fixos).
export function getRegionalOriginDefaults(originId) {
  const origin = regionalOriginsById[originId];

  if (!origin) {
    return null;
  }

  return {
    originSkills: getOriginSkills(originId),
    originPowers: getExpectedOriginPowers(originId),
    originSpecialSelections: origin.specializations?.length
      ? { craftSpecialization: origin.specializations[0] }
      : {},
  };
}

const sumInto = (target, source = {}) => {
  for (const [key, value] of Object.entries(source)) {
    target[key] = (target[key] || 0) + value;
  }
};

/**
 * Efeitos numéricos da origem regional, no mesmo formato dos efeitos de raça.
 *
 * @param {string} originId
 * @param {object} selections escolhas extras (`originSpecialSelections`)
 * @param {{trainedSkills?: string[]}} context
 */
export function getOriginEffects(
  originId,
  selections = {},
  { trainedSkills = [] } = {},
) {
  const result = {
    attributeBonus: {},
    defenseBonus: 0,
    additionalMana: 0,
    movement: 0,
    hitPoints: 0,
    hitPointsPerLevel: 0,
    manaFromCharisma: false,
    skillBonuses: {},
    skillAttributes: {},
    untrainedSkills: [],
    proficiencies: [],
    borrowedClassPowers: [],
  };
  const origin = regionalOriginsById[originId];

  if (!origin) {
    return result;
  }

  const effects = origin.effects;

  sumInto(result.attributeBonus, effects.attributeBonus);
  sumInto(result.skillBonuses, effects.skillBonuses);
  result.defenseBonus += effects.defenseBonus || 0;
  result.additionalMana += effects.additionalMana || 0;
  result.movement += effects.movement || 0;
  result.hitPoints += effects.hitPoints || 0;
  result.hitPointsPerLevel += effects.hitPointsPerLevel || 0;
  result.manaFromCharisma = Boolean(effects.manaFromCharisma);
  Object.assign(result.skillAttributes, effects.skillAttributes);
  result.untrainedSkills.push(...(effects.untrainedSkills || []));
  result.proficiencies.push(...(effects.proficiencies || []));

  for (const [skillId, bonus] of Object.entries(
    effects.trainedSkillBonuses || {},
  )) {
    if (trainedSkills.includes(skillId)) {
      result.skillBonuses[skillId] =
        (result.skillBonuses[skillId] || 0) + bonus;
    }
  }

  if (origin.choice === "attribute" && selections.attribute) {
    result.attributeBonus[selections.attribute] =
      (result.attributeBonus[selections.attribute] || 0) + 1;
  }

  // Duplo Feérico copiando Magias: aprende uma magia e recebe +1 PM.
  if (
    origin.choice === "classFeature" &&
    String(selections.featureId || "").endsWith("spellcasting")
  ) {
    result.additionalMana += 1;
  }

  if (origin.choice === "tattoo" && selections.tattoo === "defense") {
    result.defenseBonus += 1;
  }

  if (origin.choice === "classPower") {
    const ref = parseClassPowerRef(selections.classPower);

    if (ref) {
      result.borrowedClassPowers.push(ref);
    }
  }

  return result;
}

// Bônus de atributo da origem (+1 em um atributo).
export function applyOriginAttributeBonus(attributes, originId, selections) {
  const bonus = getOriginEffects(originId, selections).attributeBonus;

  if (Object.keys(bonus).length === 0) {
    return attributes;
  }

  const result = { ...attributes };

  for (const [attribute, value] of Object.entries(bonus)) {
    result[attribute] = (result[attribute] || 0) + value;
  }

  return result;
}

// Bônus que dependem de nível, atributo ou armadura.
export function getOriginDynamicBonuses(
  effects,
  { attributes = {}, level = 1, wearingHeavyArmor = false } = {},
) {
  return {
    additionalMana:
      effects.manaFromCharisma && !wearingHeavyArmor
        ? Math.min(Math.max(0, attributes.charisma || 0), level)
        : 0,
    additionalHitPoints:
      effects.hitPoints + effects.hitPointsPerLevel * Math.max(1, level),
  };
}

/**
 * Soma os efeitos da origem aos efeitos de raça (mesmo formato de
 * `getRacePowerEffects`), para que todo o motor use um só objeto.
 */
export function mergeOriginEffects(raceEffects, originEffects) {
  const skillBonuses = { ...raceEffects.skillBonuses };

  sumInto(skillBonuses, originEffects.skillBonuses);

  return {
    ...raceEffects,
    defenseBonus: raceEffects.defenseBonus + originEffects.defenseBonus,
    additionalMana: raceEffects.additionalMana + originEffects.additionalMana,
    skillBonuses,
    originMovement: originEffects.movement,
    originSkillAttributes: originEffects.skillAttributes,
    untrainedSkills: originEffects.untrainedSkills,
    originProficiencies: originEffects.proficiencies,
    borrowedClassPowers: [
      ...raceEffects.borrowedClassPowers,
      ...originEffects.borrowedClassPowers,
    ],
  };
}

export function getClassFeatureName(classId, featureId) {
  return (
    classFeatureDescriptions[`${classId}:${featureId}`]?.name ||
    classFeatureDescriptions[featureId]?.name ||
    featureId
  );
}

// Habilidades de 1º nível que o Duplo Feérico pode copiar de outra classe.
export function getFirstLevelFeatures(classId) {
  return (classProgressions[classId]?.featuresByLevel?.[1] || []).map((id) => ({
    id,
    name: getClassFeatureName(classId, id),
  }));
}

/**
 * Valida as escolhas extras de uma origem regional.
 *
 * @param {object} context `classId`, `character` (atributos, perícias,
 * poderes), `trainedElsewhere` (perícias treinadas por outras fontes) e
 * `isGeneralPowerEligible` (confere os requisitos de um poder geral).
 * @returns {string[]} mensagens de erro
 */
export function validateOriginChoices(
  originId,
  selections = {},
  {
    classId,
    character = {},
    trainedElsewhere = [],
    isGeneralPowerEligible = () => true,
  } = {},
) {
  const origin = regionalOriginsById[originId];

  if (!origin) {
    return ["Origem regional não encontrada."];
  }

  const errors = [];

  // Trocas de perícia: só quando a perícia da origem já é treinada por outra
  // fonte, e por outra perícia de classe.
  const replacements = selections.skillReplacements || {};
  const classSkillPool = new Set([
    ...(classes[classId]?.trainedSkills?.fixed || []),
    ...(classes[classId]?.trainedSkills?.chooseFrom || []),
  ]);

  for (const [fixed, replacement] of Object.entries(replacements)) {
    if (!origin.skills.includes(fixed)) {
      errors.push("A troca de perícia não corresponde à origem escolhida.");
    } else if (!trainedElsewhere.includes(fixed)) {
      errors.push(
        `${skills[fixed]?.name || fixed} só pode ser trocada se você já for treinado nela por outra fonte.`,
      );
    } else if (!skills[replacement] || replacement === fixed) {
      errors.push("Escolha uma perícia válida para substituir a da origem.");
    } else if (classId && !classSkillPool.has(replacement)) {
      errors.push("A perícia substituta deve ser uma perícia de classe.");
    }
  }

  switch (origin.choice) {
    case "attribute":
      if (!ATTRIBUTE_IDS.includes(selections.attribute)) {
        errors.push("Escolha o atributo que recebe +1.");
      }
      break;

    case "generalPower": {
      const power = generalPowers[selections.generalPower];

      if (!power) {
        errors.push("Escolha o poder geral do Cosmopolita.");
      } else if (!isGeneralPowerEligible(power)) {
        errors.push(`Pré-requisitos não atendidos para ${power.name}.`);
      }
      break;
    }

    case "combatOrTormentaPower":
      if (!selections.combatPower && !selections.tormentaPower) {
        errors.push("Escolha um poder de combate ou da Tormenta.");
      } else if (selections.combatPower && selections.tormentaPower) {
        errors.push("Escolha apenas um poder: de combate ou da Tormenta.");
      }
      break;

    case "classPower": {
      const ref = parseClassPowerRef(selections.classPower);

      if (!ref || ref.classId !== classId) {
        errors.push("Escolha um poder da sua classe para Futura Lenda.");
      } else if (!canBorrowClassPower(ref.power)) {
        errors.push(
          `${ref.power.name} exige escolhas extras e não pode ser escolhido aqui.`,
        );
      } else if (
        !evaluateClassPowerRequirements(ref.classId, ref.power, {
          ...character,
          classLevels: { ...character.classLevels, [ref.classId]: 20 },
        }).eligible
      ) {
        errors.push(`Pré-requisitos não atendidos para ${ref.power.name}.`);
      }
      break;
    }

    case "classFeature": {
      const features = getFirstLevelFeatures(selections.featureClassId);

      if (
        !classes[selections.featureClassId] ||
        selections.featureClassId === classId
      ) {
        errors.push(
          "Escolha uma classe diferente da sua para o Duplo Feérico.",
        );
      } else if (!features.some(({ id }) => id === selections.featureId)) {
        errors.push("Escolha uma habilidade de 1º nível dessa classe.");
      } else if (
        selections.featureId.endsWith("spellcasting") &&
        !circleOneSpell(selections.spellId)
      ) {
        errors.push(
          "Escolha a magia de 1º círculo que o Duplo Feérico aprende.",
        );
      }
      break;
    }

    case "arcaneSpell":
      if (!circleOneSpell(selections.spellId, { arcaneOnly: true })) {
        errors.push("Escolha uma magia arcana de 1º círculo.");
      }
      break;

    case "outsider":
      if (!circleOneSpell(selections.spellId)) {
        errors.push("Escolha uma magia de 1º círculo.");
      }
      if (!ATTRIBUTE_IDS.includes(selections.attribute)) {
        errors.push("Escolha o atributo-chave da magia.");
      }
      if (!OUTSIDER_MODES.some(({ id }) => id === selections.mode)) {
        errors.push("Escolha se é uma habilidade ou uma tecnologia.");
      }
      if (!OUTSIDER_NATURES.some(({ id }) => id === selections.nature)) {
        errors.push("Escolha se o efeito é mágico ou mundano.");
      }
      break;

    case "tattoo":
      if (!TATTOO_OPTIONS.some(({ id }) => id === selections.tattoo)) {
        errors.push("Escolha o benefício da tatuagem mística.");
      } else if (
        selections.tattoo === "spell" &&
        !circleOneSpell(selections.spellId)
      ) {
        errors.push("Escolha a magia de 1º círculo da tatuagem.");
      }
      break;

    default:
      break;
  }

  return errors;
}

// Linhas de texto com o que o jogador escolheu (ficha e resumo).
export function describeOriginChoices(originId, selections = {}, labels = {}) {
  const origin = regionalOriginsById[originId];

  if (!origin) {
    return [];
  }

  const spellName = (id) => spells.find((spell) => spell.id === id)?.name || id;
  const lines = [];

  switch (origin.choice) {
    case "attribute":
      lines.push(
        `+1 em ${labels.attributes?.[selections.attribute] || selections.attribute}`,
      );
      break;
    case "generalPower":
      lines.push(
        `Poder: ${generalPowers[selections.generalPower]?.name || selections.generalPower}`,
      );
      break;
    case "classPower": {
      const ref = parseClassPowerRef(selections.classPower);
      lines.push(`Poder de classe: ${ref?.power.name || "—"}`);
      break;
    }
    case "classFeature":
      lines.push(
        `Habilidade de ${classes[selections.featureClassId]?.name || "—"}: ${getClassFeatureName(selections.featureClassId, selections.featureId)}${selections.spellId ? ` (${spellName(selections.spellId)})` : ""}`,
      );
      break;
    case "arcaneSpell":
      lines.push(`Magia: ${spellName(selections.spellId)} (Inteligência)`);
      break;
    case "outsider":
      lines.push(
        `Magia: ${spellName(selections.spellId)} (${labels.attributes?.[selections.attribute] || selections.attribute})`,
        `${OUTSIDER_MODES.find(({ id }) => id === selections.mode)?.name || ""}; ${OUTSIDER_NATURES.find(({ id }) => id === selections.nature)?.name || ""}`,
      );
      break;
    case "tattoo":
      lines.push(
        `Tatuagem: ${TATTOO_OPTIONS.find(({ id }) => id === selections.tattoo)?.name || "—"}${selections.tattoo === "spell" ? ` (${spellName(selections.spellId)})` : ""}`,
      );
      break;
    default:
      break;
  }

  for (const spellId of origin.grantedSpells || []) {
    lines.push(`Magia: ${spellName(spellId)}`);
  }

  return lines;
}
