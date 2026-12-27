import { magicPowers } from "@/features/character-sheet/lib/rules/data/magic-powers.js";
import {
  spellManaCosts,
  spellcastingRules,
} from "@/features/character-sheet/lib/rules/data/spellcasting.js";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.js";
import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.js";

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

  if (classRules.fixedSchools) {
    selectedSchools = classRules.fixedSchools;
  } else if (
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

// Maior círculo de magia arcana que o personagem pode lançar (0 se não for
// conjurador arcano). Usado pelo Robe do Arquimago.
export function getHighestArcaneCircle(classLevels = {}) {
  let highest = 0;

  for (const [classId, level] of Object.entries(classLevels)) {
    const rules = spellcastingRules[classId];

    if (rules?.type !== "arcane" || !rules.circleLevels) {
      continue;
    }
    for (const [circle, requiredLevel] of Object.entries(rules.circleLevels)) {
      if (level >= requiredLevel) {
        highest = Math.max(highest, Number(circle));
      }
    }
  }

  return highest;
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
  cumulativeReductions = [],
  isTrick = false,
}) {
  const baseCost = getSpellManaCost(circle);

  if (
    isTrick &&
    (enhancementCosts.length > 0 ||
      reductions.length > 0 ||
      cumulativeReductions.length > 0)
  ) {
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

  const normalizedReductions = [
    ...reductions,
    ...cumulativeReductions.map((amount) => ({ amount, cumulative: true })),
  ].map((reduction) => {
    const amount =
      typeof reduction === "number" ? reduction : reduction?.amount;
    const cumulative =
      typeof reduction === "number" ? false : reduction?.cumulative === true;

    if (!Number.isInteger(amount) || amount < 0) {
      throw new Error(
        "Cada redução de custo deve ser um inteiro não negativo.",
      );
    }

    return { amount, cumulative };
  });
  const highestNonCumulativeReduction = Math.max(
    0,
    ...normalizedReductions
      .filter(({ cumulative }) => !cumulative)
      .map(({ amount }) => amount),
  );
  const cumulativeReduction = normalizedReductions
    .filter(({ cumulative }) => cumulative)
    .reduce((total, { amount }) => total + amount, 0);
  const totalReduction = highestNonCumulativeReduction + cumulativeReduction;

  return isTrick
    ? 0
    : Math.max(1, baseCost + totalEnhancementCost - totalReduction);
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
  isTrick = false,
  manaSpent = isTrick ? 0 : getSpellManaCost(circle),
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

  if (
    !Number.isInteger(manaSpent) ||
    manaSpent < (isTrick ? 0 : 1) ||
    (isTrick && manaSpent !== 0)
  ) {
    errors.push(
      isTrick
        ? "Truques não possuem custo em PM."
        : "O gasto de PM deve ser um número inteiro positivo.",
    );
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
    classPath === "witch" &&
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
    if (!Number.isInteger(concentration.damage) || concentration.damage < 0) {
      errors.push(
        "O dano para o teste de concentração deve ser um inteiro não negativo.",
      );
    } else {
      concentrationCheckDifficulty = 10 + concentration.damage;
    }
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
    baseManaCost: isTrick ? 0 : getSpellManaCost(circle),
    ritualMaterialCost: isRitual ? manaSpent * 10 : 0,
    executionMinutes: isRitual ? 60 : null,
    armorCheckDifficulty,
    concentrationCheckDifficulty,
    requiresArcaneArmorCheck: requiresArmorCheck,
    ignoresGesturesAndWords: discreetMagic,
  };
}

// Arma Espiritual invoca a arma preferida da divindade: devotos de divindades
// sem arma preferida (Lena e Marah) não podem aprender a magia.
export function isSpellAllowedForDeity(spellId, deityId) {
  return !(
    spellId === "arma-espiritual" && deities[deityId]?.cannotCastSpiritualWeapon
  );
}

export function resolveSpellcastingLoadout({
  classId,
  classLevel,
  classPath,
  knownSpellIds = [],
  selectedSchools = [],
  additionalKnownSpells = 0,
  hasRequiredFocus = true,
  hasGrimoire = true,
  additionalAllowedSpellIds = [],
  deityId = null,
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
  const schoolFilter = progress.selectedSchools;
  const extra = classRules.extraSpells;
  const excluded = classRules.excludedSchools || [];
  const available = spells.filter(
    (spell) =>
      (spell.type === progress.type ||
        additionalAllowedIds.has(spell.id) ||
        (extra &&
          spell.type === extra.type &&
          spell.school === extra.school)) &&
      spell.circle <= progress.maximumCircle &&
      !excluded.includes(spell.school) &&
      (!schoolFilter.length || schoolFilter.includes(spell.school)),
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
  if (classRules.minimumSchoolShare) {
    const { school, fraction } = classRules.minimumSchoolShare;
    const inSchool = knownSpellIds.filter(
      (id) => spells.find((spell) => spell.id === id)?.school === school,
    ).length;
    if (inSchool < Math.ceil(knownSpellIds.length * fraction)) {
      errors.push(
        "Pelo menos metade das magias aprendidas deve ser de necromancia.",
      );
    }
  }
  if (knownSpellIds.some((id) => !availableIds.has(id))) {
    errors.push(
      "Há magias incompatíveis com o tipo, círculo ou escolas disponíveis.",
    );
  }

  if (knownSpellIds.some((id) => !isSpellAllowedForDeity(id, deityId))) {
    errors.push(
      "Devotos de divindades sem arma preferida não podem aprender Arma Espiritual.",
    );
  }

  return {
    valid: errors.length === 0,
    errors,
    progress,
    knownSpellIds: errors.length === 0 ? knownSpellIds : [],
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
