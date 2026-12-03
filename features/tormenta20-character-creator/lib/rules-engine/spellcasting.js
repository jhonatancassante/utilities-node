import { spellManaCosts, spellcastingRules } from "./data/spellcasting.js";
import { spells } from "./data/spells.js";
import { magicPowers } from "./data/magic-powers.js";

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
  const attribute =
    classRules.attributeByPath?.[classPath] || classRules.attribute;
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
    focusRules: pathRules.requiresFocus
      ? {
          durability: pathRules.focusDurability,
          destroyedStunRounds: pathRules.destroyedFocusStunRounds,
          recoveryDays: pathRules.focusRecoveryDays,
          recoveryCost: pathRules.focusRecoveryCost,
        }
      : null,
    requiresGrimoire: Boolean(pathRules.requiresGrimoire),
    studyMinutes: pathRules.studyMinutes || null,
    hasBloodline: Boolean(pathRules.requiresBloodline),
    requiresBloodline: Boolean(pathRules.requiresBloodline),
    basicHeritageGranted: Boolean(pathRules.bloodlineGrantsBasicHeritage),
    canCastInLightArmorWithoutCheck: Boolean(
      classRules.canCastInLightArmorWithoutCheck,
    ),
  };
}

export function getSpellManaCost(circle) {
  const cost = spellManaCosts[circle];

  if (!cost) {
    throw new Error("Círculo de magia inválido.");
  }
  return cost;
}

export function getMaximumSpellMana(characterLevel, bonuses = 0) {
  if (
    !Number.isInteger(characterLevel) ||
    characterLevel < 1 ||
    characterLevel > 20
  ) {
    throw new Error("O nível do personagem deve estar entre 1 e 20.");
  }
  if (!Number.isInteger(bonuses)) {
    throw new Error("Os bônus ao limite de PM devem ser inteiros.");
  }
  return characterLevel + bonuses;
}

export function calculateSpellManaCost({
  circle,
  enhancementCosts = [],
  reductions = [],
  isTrick = false,
}) {
  const baseCost = getSpellManaCost(circle);

  if (isTrick && (enhancementCosts.length > 0 || reductions.length > 0)) {
    throw new Error(
      "Truques não podem ser combinados com outros aprimoramentos.",
    );
  }

  const totalEnhancementCost = enhancementCosts.reduce((total, cost) => {
    if (!Number.isInteger(cost) || cost < 0) {
      throw new Error(
        "O custo de cada aprimoramento deve ser um inteiro não negativo.",
      );
    }
    return total + cost;
  }, 0);

  const totalReduction = reductions.reduce((total, reduction) => {
    if (!Number.isInteger(reduction) || reduction < 0) {
      throw new Error(
        "Cada redução de custo deve ser um inteiro não negativo.",
      );
    }
    return total + reduction;
  }, 0);

  return isTrick
    ? 0
    : Math.max(0, baseCost + totalEnhancementCost - totalReduction);
}

export function validateSpellEnhancements({
  enhancements = [],
  isTrick = false,
}) {
  const errors = [];

  if (isTrick && enhancements.length > 0) {
    errors.push("Truques não podem ser combinados com outros aprimoramentos.");
  }

  const changedCharacteristics = enhancements.flatMap(
    (enhancement) => enhancement.changes || [],
  );
  const duplicatedCharacteristics = changedCharacteristics.filter(
    (characteristic, index) =>
      changedCharacteristics.indexOf(characteristic) !== index,
  );

  if (duplicatedCharacteristics.length > 0) {
    errors.push(
      "Aprimoramentos que alteram a mesma característica não se acumulam.",
    );
  }

  return { valid: errors.length === 0, errors };
}

export function getMagicPowerRules(powerId) {
  const rules = magicPowers[powerId];

  if (!rules) {
    throw new Error(`Poder de magia não encontrado: ${powerId}.`);
  }
  return rules;
}

export function validateSpellCasting({
  circle,
  manaSpent = getSpellManaCost(circle),
  characterLevel,
  manaLimitBonus = 0,
  spellSource = "class",
  spellType = "arcane",
  classId,
  classPath,
  armorCategory = "none",
  armorPenalty = 0,
  bardCanIgnoreLightArmor = classId === "bard",
  hasFreeHand = true,
  canSpeak = true,
  discreetMagic = false,
  hasRequiredFocus = true,
  isRitual = false,
  canCastRitual = false,
  concentration = null,
}) {
  const errors = [];
  const baseManaLimit = getMaximumSpellMana(characterLevel, manaLimitBonus);
  const maximumMana = isRitual ? baseManaLimit * 2 : baseManaLimit;

  if (isRitual && !canCastRitual) {
    errors.push(
      "Celebrar Ritual é necessário para conjurar uma magia como ritual.",
    );
  }

  if (!Number.isInteger(manaSpent) || manaSpent < 0) {
    errors.push("O gasto de PM deve ser um número inteiro não negativo.");
  } else if (manaSpent > maximumMana) {
    errors.push(`O limite de PM por magia é ${maximumMana}.`);
  }

  if (!discreetMagic && (!hasFreeHand || !canSpeak)) {
    errors.push(
      "A conjuração exige ao menos uma mão livre e capacidade de pronunciar palavras.",
    );
  }

  if (
    spellSource === "class" &&
    classId === "arcanist" &&
    classPath === "bruxo" &&
    !hasRequiredFocus
  ) {
    errors.push(
      "O caminho Bruxo exige que o foco esteja disponível para conjurar.",
    );
  }

  const ignoresArcaneArmor =
    discreetMagic || spellSource !== "class" || spellType !== "arcane";
  const bardIgnoresArmor = bardCanIgnoreLightArmor && armorCategory === "light";
  const requiresArmorCheck =
    !ignoresArcaneArmor && !bardIgnoresArmor && armorCategory !== "none";

  const armorCheckDifficulty = requiresArmorCheck
    ? 20 + manaSpent + armorPenalty
    : null;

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
    baseManaLimit,
    baseManaCost: getSpellManaCost(circle),
    ritualMaterialCost: isRitual ? manaSpent * 10 : 0,
    executionMinutes: isRitual ? 60 : null,
    armorCheckDifficulty,
    concentrationCheckDifficulty,
    requiresArcaneArmorCheck: requiresArmorCheck,
    ignoresGesturesAndWords: discreetMagic,
  };
}

export function resolveSpellcastingLoadout({
  classId,
  classLevel,
  classPath,
  knownSpellIds = [],
  preparedSpellIds = [],
  selectedSchools = [],
  additionalKnownSpells = 0,
  hasRequiredFocus = true,
  hasGrimoire = true,
  additionalAllowedSpellIds = [],
}) {
  const progress = getSpellcastingProgress({
    classId,
    classLevel,
    classPath,
    selectedSchools,
  });
  const errors = [];
  const classRules = spellcastingRules[classId];

  if (!Number.isInteger(additionalKnownSpells) || additionalKnownSpells < 0) {
    errors.push(
      "A quantidade de magias adicionais deve ser um inteiro não negativo.",
    );
  }

  progress.knownSpells += Math.max(0, additionalKnownSpells);
  if (progress.preparedSpells !== null) {
    progress.preparedSpells = Math.floor(progress.knownSpells * 0.5);
  }

  if (progress.requiresFocus && !hasRequiredFocus) {
    errors.push("O caminho Bruxo exige que o foco esteja disponível.");
  }
  if (progress.requiresGrimoire && !hasGrimoire) {
    errors.push("O caminho Mago exige um grimório.");
  }

  const additionalAllowedIds = new Set(additionalAllowedSpellIds);
  const available = spells.filter(
    (spell) =>
      (spell.type === progress.type || additionalAllowedIds.has(spell.id)) &&
      spell.circle <= progress.maximumCircle &&
      (!selectedSchools.length || selectedSchools.includes(spell.school)),
  );
  const availableIds = new Set(available.map(({ id }) => id));

  if (knownSpellIds.length !== progress.knownSpells) {
    errors.push(
      `Esta progressão permite conhecer exatamente ${progress.knownSpells} magias.`,
    );
  }
  if (new Set(knownSpellIds).size !== knownSpellIds.length) {
    errors.push("Não escolha a mesma magia mais de uma vez.");
  }
  if (knownSpellIds.some((id) => !availableIds.has(id))) {
    errors.push(
      "Há magias incompatíveis com o tipo, círculo ou escolas disponíveis.",
    );
  }

  if (classId === "arcanist" && classPath === "mago") {
    if (preparedSpellIds.length !== progress.preparedSpells) {
      errors.push(
        `O Mago deve memorizar exatamente ${progress.preparedSpells} magias.`,
      );
    }
    if (new Set(preparedSpellIds).size !== preparedSpellIds.length) {
      errors.push("Não memorize a mesma magia mais de uma vez.");
    }
    if (preparedSpellIds.some((id) => !knownSpellIds.includes(id))) {
      errors.push("Só é possível memorizar magias que o Mago conhece.");
    }
  } else if (preparedSpellIds.length > 0) {
    errors.push(
      "A preparação diária de magias é uma particularidade do caminho Mago.",
    );
  }

  return {
    valid: errors.length === 0,
    errors,
    progress,
    knownSpellIds: errors.length === 0 ? knownSpellIds : [],
    preparedSpellIds: errors.length === 0 ? preparedSpellIds : [],
    requiresFocus: Boolean(classRules.paths?.[classPath]?.requiresFocus),
    requiresGrimoire: Boolean(classRules.paths?.[classPath]?.requiresGrimoire),
    requiresBloodline: Boolean(
      classRules.paths?.[classPath]?.requiresBloodline,
    ),
    basicHeritageGranted: Boolean(
      classRules.paths?.[classPath]?.bloodlineGrantsBasicHeritage,
    ),
  };
}
