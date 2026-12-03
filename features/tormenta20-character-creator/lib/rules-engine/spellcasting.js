import { spellcastingRules } from "./data/spellcasting.js";
import { spells } from "./data/spells.js";

function getAvailableCircle(classRules, level) {
  return Math.max(
    ...Object.entries(classRules.circleLevels)
      .filter(([, requiredLevel]) => level >= requiredLevel)
      .map(([circle]) => Number(circle)),
  );
}

function countLearnedSpells(classRules, classLevel, classPath) {
  const pathRules = classRules.paths?.[classPath] || {};
  const learning = pathRules.learning || classRules.learning;
  const startingSpells = pathRules.startingSpells ?? classRules.startingSpells;
  let learned = startingSpells;

  if (learning === "every-level") {
    learned += classLevel - 1;
  }

  if (learning === "even-levels") {
    learned += Math.floor(classLevel / 2);
  }

  if (learning === "odd-levels-after-first") {
    learned += Math.floor((classLevel - 1) / 2);
  }

  if (pathRules.extraSpellOnNewCircle) {
    learned += Object.values(classRules.circleLevels).filter(
      (requiredLevel) => requiredLevel > 1 && classLevel >= requiredLevel,
    ).length;
  }

  return learned;
}

export function getSpellcastingProgress({
  classId,
  classLevel,
  classPath,
  selectedSchools = [],
}) {
  const classRules = spellcastingRules[classId];

  if (!classRules) {
    throw new Error(`A classe ${classId} não possui progressão de magias.`);
  }

  if (!Number.isInteger(classLevel) || classLevel < 1 || classLevel > 20) {
    throw new Error("O nível de classe deve estar entre 1 e 20.");
  }

  if (classRules.paths && !classRules.paths[classPath]) {
    throw new Error("Escolha um caminho de arcanista válido.");
  }

  const availableSchools = new Set(spells.map(({ school }) => school));

  if (
    classRules.allowedSchools &&
    selectedSchools.length !== classRules.allowedSchools
  ) {
    throw new Error(
      `Escolha exatamente ${classRules.allowedSchools} escolas de magia.`,
    );
  }

  if (selectedSchools.some((school) => !availableSchools.has(school))) {
    throw new Error("Escolha escolas de magia válidas.");
  }

  if (new Set(selectedSchools).size !== selectedSchools.length) {
    throw new Error("As escolas de magia escolhidas devem ser diferentes.");
  }

  const maximumCircle = getAvailableCircle(classRules, classLevel);
  const knownSpells = countLearnedSpells(classRules, classLevel, classPath);
  const attribute = classRules.attributeByPath?.[classPath] || classRules.attribute;
  const pathRules = classRules.paths?.[classPath] || {};
  const preparedSpells = pathRules.preparedFraction
    ? Math.floor(knownSpells * pathRules.preparedFraction)
    : null;

  return {
    type: classRules.type,
    attribute,
    maximumCircle,
    knownSpells,
    preparedSpells,
    selectedSchools,
    requiresFocus: Boolean(pathRules.requiresFocus),
    requiresGrimoire: Boolean(pathRules.requiresGrimoire),
    hasBloodline: Boolean(pathRules.hasBloodline),
  };
}
