import { classes } from "./rules-engine/data/classes.js";
import { generalPowers } from "./rules-engine/data/general-powers.js";
import { tormentaPowers } from "./rules-engine/data/tormenta-powers.js";
import { evaluateRequirements } from "./rules-engine/choices.js";
import { getAvailableClassPowers } from "./rules-engine/class-powers.js";
import {
  calculateMulticlassStats,
  getCharacterClassProgression,
} from "./rules-engine/progression.js";

function getPowerCatalog(type) {
  if (type === "general") return generalPowers;
  if (type === "tormenta") return tormentaPowers;
  return null;
}

function validatePowerChoice({
  choice,
  classId,
  character,
  selectedPowers,
  selectedClassPowers = [],
}) {
  if (!choice || !["class", "general", "tormenta"].includes(choice.type)) {
    return "Escolha um poder válido para este nível.";
  }

  if (typeof choice.id !== "string" || !choice.id) {
    return "Informe o poder escolhido para este nível.";
  }

  if (choice.type === "class") {
    const available = getAvailableClassPowers(classId, {
      ...character,
      classPowerIds: selectedClassPowers,
    });

    return available.some(({ id }) => id === choice.id)
      ? null
      : `O poder de classe "${choice.id}" não está disponível para ${classes[classId].name} neste nível.`;
  }

  const catalog = getPowerCatalog(choice.type);
  const power = catalog[choice.id];

  if (!power) {
    return "O poder escolhido não pertence à categoria informada.";
  }

  const requirements = evaluateRequirements(power.requirements, {
    ...character,
    powers: [...selectedPowers.general, ...selectedPowers.class],
    tormentaPowers: selectedPowers.tormenta,
  });

  if (!requirements.eligible) {
    return `Pré-requisitos não atendidos para ${power.name}: ${requirements.missing.join(", ")}.`;
  }

  const selected = selectedPowers[choice.type];

  if (!power.repeatable && selected.includes(choice.id)) {
    return `${power.name} não pode ser escolhido mais de uma vez.`;
  }

  return null;
}

/**
 * Validates the chronological advancement history of a character.
 *
 * Each entry represents one character level. The first entry establishes the
 * starting class at character level 1; every following entry adds one level
 * to the selected class. From character level 2 onward, the entry must contain
 * the power selected for that level.
 */
export function validateCharacterProgression({
  levels = [],
  attributes = {},
  raceId,
  classChoices = {},
  primaryClassId,
  trainedSkills = [],
  proficiencies = [],
  deity = null,
  knownSpellIds = [],
} = {}) {
  const errors = [];
  const classLevels = {};
  const selectedPowers = {
    class: [],
    general: [],
    tormenta: [],
  };
  const selectedClassPowersByClass = {};

  if (!Array.isArray(levels) || levels.length === 0) {
    return {
      valid: false,
      errors: ["Informe a progressão do personagem a partir do 1º nível."],
      characterLevel: 0,
      classLevels,
      progression: null,
      stats: null,
      selectedPowers,
    };
  }

  if (levels.length > 20) {
    errors.push("O personagem não pode ultrapassar o 20º nível.");
  }

  for (const [index, entry] of levels.entries()) {
    const characterLevel = index + 1;

    if (!entry || !classes[entry.classId]) {
      errors.push(`Escolha uma classe válida no nível ${characterLevel}.`);
      continue;
    }

    classLevels[entry.classId] = (classLevels[entry.classId] || 0) + 1;

    if (characterLevel > 20) {
      continue;
    }

    if (characterLevel === 1 && entry.power) {
      errors.push("O personagem não escolhe um poder de progressão no 1º nível.");
    }

    if (characterLevel > 1) {
      if (!entry.power) {
        errors.push(`Escolha um poder para o ${characterLevel}º nível.`);
        continue;
      }

      const currentProgression = getCharacterClassProgression(classLevels);
      const character = {
        level: characterLevel,
        classLevels: { ...classLevels },
        classIds: Object.keys(classLevels),
        classPaths: Object.fromEntries(
          Object.entries(classChoices).map(([id, choices]) => [
            id,
            choices?.path || choices?.magicPath,
          ]),
        ),
        classFeatures: currentProgression.classFeatures,
        maximumSpellCircle: currentProgression.maximumSpellCircle,
        attributes,
        trainedSkills,
        proficiencies,
        deity,
        knownSpellIds,
        powers: [...selectedPowers.general, ...selectedPowers.class],
        tormentaPowers: [...selectedPowers.tormenta],
        classPowerIds: [...selectedPowers.class],
      };

      const error = validatePowerChoice({
        choice: entry.power,
        classId: entry.classId,
        character,
        selectedPowers,
        selectedClassPowers:
          selectedClassPowersByClass[entry.classId] || [],
      });

      if (error) {
        errors.push(`Nível ${characterLevel}: ${error}`);
        continue;
      }

      selectedPowers[entry.power.type].push(entry.power.id);

      if (entry.power.type === "class") {
        selectedClassPowersByClass[entry.classId] ||= [];
        selectedClassPowersByClass[entry.classId].push(entry.power.id);
      }
    }
  }

  const effectivePrimaryClassId = primaryClassId || levels[0]?.classId;

  if (levels[0]?.classId && effectivePrimaryClassId !== levels[0].classId) {
    errors.push("A classe inicial deve corresponder à classe do 1º nível.");
  }

  const characterLevel = Object.values(classLevels).reduce(
    (total, level) => total + level,
    0,
  );

  let progression = null;
  let stats = null;

  if (characterLevel > 0 && characterLevel <= 20) {
    try {
      progression = getCharacterClassProgression(classLevels);
    } catch (error) {
      errors.push(error.message);
    }

    try {
      stats = calculateMulticlassStats({
        attributes,
        classLevels,
        primaryClassId: effectivePrimaryClassId,
        classChoices,
        raceId,
      });
    } catch (error) {
      errors.push(error.message);
    }
  }

  return {
    valid: errors.length === 0,
    errors: [...new Set(errors)],
    characterLevel,
    primaryClassId: effectivePrimaryClassId || null,
    classLevels,
    progression,
    stats,
    selectedPowers,
  };
}
