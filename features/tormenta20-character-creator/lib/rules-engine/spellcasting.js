import { spellManaCosts, spellcastingRules } from "./data/spellcasting.js";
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

  if (learning === "every-level") learned += classLevel - 1;
  if (learning === "even-levels") learned += Math.floor(classLevel / 2);
  if (learning === "odd-levels-after-first") learned += Math.floor((classLevel - 1) / 2);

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

  if (!classRules) throw new Error(`A classe ${classId} não possui progressão de magias.`);
  if (!Number.isInteger(classLevel) || classLevel < 1 || classLevel > 20) {
    throw new Error("O nível de classe deve estar entre 1 e 20.");
  }
  if (classRules.paths && !classRules.paths[classPath]) {
    throw new Error("Escolha um caminho de arcanista válido.");
  }

  const availableSchools = new Set(spells.map(({ school }) => school));

  if (classRules.allowedSchools && selectedSchools.length !== classRules.allowedSchools) {
    throw new Error(`Escolha exatamente ${classRules.allowedSchools} escolas de magia.`);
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

  return {
    type: classRules.type,
    attribute,
    maximumCircle,
    knownSpells,
    preparedSpells: pathRules.preparedFraction
      ? Math.floor(knownSpells * pathRules.preparedFraction)
      : null,
    selectedSchools,
    requiresFocus: Boolean(pathRules.requiresFocus),
    focusDurability: pathRules.focusDurability || null,
    requiresGrimoire: Boolean(pathRules.requiresGrimoire),
    studyMinutes: pathRules.studyMinutes || null,
    hasBloodline: Boolean(pathRules.requiresBloodline),
    basicHeritageGranted: Boolean(pathRules.bloodlineGrantsBasicHeritage),
    canCastInLightArmorWithoutCheck: Boolean(classRules.canCastInLightArmorWithoutCheck),
  };
}

export function getSpellManaCost(circle) {
  const cost = spellManaCosts[circle];

  if (!cost) throw new Error("Círculo de magia inválido.");
  return cost;
}

export function getMaximumSpellMana(characterLevel, bonuses = 0) {
  if (!Number.isInteger(characterLevel) || characterLevel < 1 || characterLevel > 20) {
    throw new Error("O nível do personagem deve estar entre 1 e 20.");
  }
  if (!Number.isInteger(bonuses) || bonuses < 0) {
    throw new Error("Os bônus ao limite de PM devem ser inteiros e não negativos.");
  }
  return characterLevel + bonuses;
}

export function validateSpellCasting({
  circle,
  manaSpent = getSpellManaCost(circle),
  characterLevel,
  manaLimitBonus = 0,
  spellSource = "class",
  spellType = "arcane",
  armorCategory = "none",
  armorPenalty = 0,
  bardCanIgnoreLightArmor = false,
  hasFreeHand = true,
  canSpeak = true,
  concentration = null,
}) {
  const errors = [];
  const maximumMana = getMaximumSpellMana(characterLevel, manaLimitBonus);

  if (!Number.isInteger(manaSpent) || manaSpent < 0) {
    errors.push("O gasto de PM deve ser um número inteiro não negativo.");
  } else if (manaSpent > maximumMana) {
    errors.push(`O limite de PM por magia é ${maximumMana}.`);
  }

  if (!hasFreeHand || !canSpeak) {
    errors.push("A conjuração exige ao menos uma mão livre e capacidade de pronunciar palavras.");
  }

  const ignoresArcaneArmor = spellSource !== "class" || spellType !== "arcane";
  const bardIgnoresArmor = bardCanIgnoreLightArmor && armorCategory === "light";
  const requiresArmorCheck =
    !ignoresArcaneArmor &&
    !bardIgnoresArmor &&
    armorCategory !== "none";

  let armorCheckDifficulty = null;
  if (requiresArmorCheck) {
    armorCheckDifficulty = 20 + manaSpent + armorPenalty;
  }

  let concentrationCheckDifficulty = null;
  if (concentration?.type === "damage") {
    concentrationCheckDifficulty = concentration.damage;
  } else if (concentration?.type === "difficult") {
    concentrationCheckDifficulty = 15 + manaSpent;
  } else if (concentration?.type === "terrible") {
    concentrationCheckDifficulty = 20 + manaSpent;
  } else if (concentration && concentration.type !== "none") {
    errors.push("Situação de concentração inválida.");
  }

  return {
    valid: errors.length === 0,
    errors,
    manaLimit: maximumMana,
    baseManaCost: getSpellManaCost(circle),
    armorCheckDifficulty,
    concentrationCheckDifficulty,
    requiresArcaneArmorCheck: requiresArmorCheck,
  };
}

export function resolveSpellcastingLoadout({
  classId,
  classLevel,
  classPath,
  knownSpellIds = [],
  preparedSpellIds = [],
  selectedSchools = [],
}) {
  const progress = getSpellcastingProgress({
    classId,
    classLevel,
    classPath,
    selectedSchools,
  });
  const errors = [];
  const classRules = spellcastingRules[classId];
  const available = spells.filter(
    (spell) =>
      spell.type === progress.type &&
      spell.circle <= progress.maximumCircle &&
      (!selectedSchools.length || selectedSchools.includes(spell.school)),
  );
  const availableIds = new Set(available.map(({ id }) => id));

  if (knownSpellIds.length !== progress.knownSpells) {
    errors.push(`Esta progressão permite conhecer exatamente ${progress.knownSpells} magias.`);
  }
  if (new Set(knownSpellIds).size !== knownSpellIds.length) {
    errors.push("Não escolha a mesma magia mais de uma vez.");
  }
  if (knownSpellIds.some((id) => !availableIds.has(id))) {
    errors.push("Há magias incompatíveis com o tipo, círculo ou escolas disponíveis.");
  }

  if (classId === "arcanist" && classPath === "mago") {
    if (preparedSpellIds.length !== progress.preparedSpells) {
      errors.push(`O Mago deve memorizar exatamente ${progress.preparedSpells} magias.`);
    }
    if (new Set(preparedSpellIds).size !== preparedSpellIds.length) {
      errors.push("Não memorize a mesma magia mais de uma vez.");
    }
    if (preparedSpellIds.some((id) => !knownSpellIds.includes(id))) {
      errors.push("Só é possível memorizar magias que o Mago conhece.");
    }
  } else if (preparedSpellIds.length > 0) {
    errors.push("A preparação diária de magias é uma particularidade do caminho Mago.");
  }

  return {
    valid: errors.length === 0,
    errors,
    progress,
    knownSpellIds: errors.length === 0 ? knownSpellIds : [],
    preparedSpellIds: errors.length === 0 ? preparedSpellIds : [],
    requiresFocus: Boolean(classRules.paths?.[classPath]?.requiresFocus),
    requiresGrimoire: Boolean(classRules.paths?.[classPath]?.requiresGrimoire),
  };
}
