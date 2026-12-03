import {\n  arcanistFamiliarOptions,\n  barbarianTotems,\n  druidAnimalCompanionTypes,\n  hunterTrapRules,\n  classPowers,\n  getClassPowers,\n} from "./data/class-powers.js";

function hasRequirement(requirement, classId, character) {
  if (requirement.startsWith("class-level:")) {
    const requiredLevel = Number(requirement.split(":")[1]);
    return (character.classLevels?.[classId] || character.classLevel || 0) >= requiredLevel;
  }

  if (requirement.startsWith("path:")) {
    const paths = requirement.slice(5).split("-or-");
    const selectedPath = character.classPaths?.[classId] || character.classPath;
    return paths.includes(selectedPath);
  }

  if (requirement.startsWith("trained:")) {
    const skillId = requirement.slice(8);
    return (character.trainedSkills || []).includes(skillId);
  }

  if (requirement.startsWith("attribute:")) {
    const [, attribute, minimum] = requirement.split(":");
    return (character.attributes?.[attribute] || 0) >= Number(minimum);
  }

  if (requirement.startsWith("power:")) {
    const powerId = requirement.slice(6);

    if (powerId === "dissipar-magia") {
      return (character.knownSpellIds || []).includes("dissipar-magia");
    }

    return [
      ...(character.powers || []),
      ...(character.classPowerIds || []),
      ...(character.tormentaPowers || []),
    ].includes(powerId);
  }

  if (requirement === "musical-instrument") {
    return Boolean(
      character.hasMusicalInstrument ||
      (character.equipment || []).some((item) => item.category === "musical-instrument"),
    );
  }

  if (requirement === "major-deity-devotee" || requirement === "devotee") {
    return Boolean(character.deity);
  }

  if (requirement === "shield-proficiency") {
    return (character.proficiencies || []).some((proficiency) =>
      ["shield", "shields"].includes(proficiency),
    );
  }

  if (requirement === "heavy-armor") {
    return (
      character.armorCategory === "heavy" ||
      (character.equipment || []).some(
        (item) => item.category === "armor" && item.armorCategory === "heavy",
      )
    );
  }

  if (requirement === "any-mass-power") {
    return (character.classPowerIds || []).some((powerId) => powerId.startsWith("mass-"));
  }

  return false;
}

export function getAvailableClassPowers(classId, character = {}) {
  const classLevel = character.classLevels?.[classId] || character.classLevel || 0;

  if (classLevel < 2) return [];

  const selectedIds = new Set([
    ...(character.powers || []),
    ...(character.classPowerIds || []),
  ]);

  return getClassPowers(classId).filter((power) => {
    const requirementsMet = power.requirements.every((requirement) =>
      hasRequirement(requirement, classId, character),
    );
    return requirementsMet && (power.repeatable || !selectedIds.has(power.id));
  });
}

export function getClassPowerById(classId, powerId) {
  const power = (classPowers[classId] || []).find((entry) => entry.id === powerId);

  if (!power) {
    throw new Error(`Poder ${powerId} não encontrado para a classe ${classId}.`);
  }

  return power;
}

export function validateClassPowerSelection({
  classId,
  powerIds = [],
  character = {},
}) {
  const errors = [];
  const powers = powerIds.map((powerId) => getClassPowerById(classId, powerId));

  for (const [index, power] of powers.entries()) {
    if (!power.repeatable && powerIds.indexOf(power.id) !== index) {
      errors.push(`O poder ${power.name} não pode ser escolhido mais de uma vez.`);
    }

    const available = getAvailableClassPowers(classId, {
      ...character,
      classPowerIds: [
        ...(character.classPowerIds || []),
        ...powerIds.slice(0, index),
      ],
    });

    if (!available.some((option) => option.id === power.id)) {
      errors.push(`Os pré-requisitos de ${power.name} não foram atendidos.`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    selected: errors.length === 0 ? powerIds : [],
  };
}

export { getClassPowers } from "./data/class-powers.js";

export function getDruidAnimalCompanionType(typeId) {
  const type = druidAnimalCompanionTypes[typeId];

  if (!type) throw new Error(`Tipo de companheiro animal inválido: ${typeId}.`);
  return type;
}

export function getHunterTrapRules() {
  return hunterTrapRules;
}
