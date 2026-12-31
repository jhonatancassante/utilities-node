import {
  spellManaCosts,
  spellcastingRules,
  type SpellcastingPathRules,
  type SpellcastingRules,
} from "@/features/character-sheet/lib/rules/data/spellcasting.ts";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.ts";
import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.ts";

function getAvailableCircle(classRules: SpellcastingRules, level: number) {
  return Math.max(
    ...Object.entries(classRules.circleLevels)
      .filter(([, requiredLevel]) => level >= requiredLevel)
      .map(([circle]) => Number(circle)),
  );
}

function countLearnedSpells(
  classRules: SpellcastingRules,
  classLevel: number,
  classPath: string | undefined,
) {
  const pathRules: SpellcastingPathRules =
    classRules.paths?.[classPath as string] || {};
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

type SpellcastingProgressInput = {
  classId: string;
  classLevel: number;
  classPath?: string;
  selectedSchools?: string[];
};

export function getSpellcastingProgress({
  classId,
  classLevel,
  classPath,
  selectedSchools = [],
}: SpellcastingProgressInput) {
  const classRules = spellcastingRules[classId];

  if (!classRules) {
    throw new Error(`A classe ${classId} não possui progressão de magias.`);
  }
  if (!Number.isInteger(classLevel) || classLevel < 1 || classLevel > 20) {
    throw new Error("O nível de classe deve estar entre 1 e 20.");
  }
  if (classRules.paths && !classRules.paths[classPath as string]) {
    throw new Error("Escolha um caminho de arcanista válido.");
  }

  const availableSchools = new Set<string>(spells.map(({ school }) => school));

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
    classRules.attributeByPath?.[classPath as string] || classRules.attribute;
  const pathRules: SpellcastingPathRules =
    classRules.paths?.[classPath as string] || {};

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
export function getHighestArcaneCircle(
  classLevels: Record<string, number> = {},
) {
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

export function getSpellManaCost(circle: number) {
  const cost = spellManaCosts[circle];

  if (!cost) {
    throw new Error("Círculo de magia inválido.");
  }
  return cost;
}

// O limite é o nível na classe que concede a magia ou, para magias de raça,
// origem e poderes, o nível do personagem (p. 224).
export function getMaximumSpellMana(level: number, bonuses = 0) {
  if (!Number.isInteger(level) || level < 1 || level > 20) {
    throw new Error("O nível do conjurador deve estar entre 1 e 20.");
  }
  if (!Number.isInteger(bonuses)) {
    throw new Error("Os bônus ao limite de PM devem ser inteiros.");
  }
  return level + bonuses;
}

type SpellManaCostInput = {
  circle: number;
  enhancementCosts?: number[];
  // Número: redução que não acumula com outras.
  reductions?: (number | { amount: number; cumulative?: boolean })[];
  cumulativeReductions?: number[];
  // Alta Arcana: metade do custo, depois de tudo o mais.
  halved?: boolean;
  isTrick?: boolean;
};

export function calculateSpellManaCost({
  circle,
  enhancementCosts = [],
  reductions = [],
  cumulativeReductions = [],
  halved = false,
  isTrick = false,
}: SpellManaCostInput) {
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

  const cost = baseCost + totalEnhancementCost - totalReduction;

  return isTrick ? 0 : Math.max(1, halved ? Math.floor(cost / 2) : cost);
}

type SpellEnhancementsInput = {
  // `changes`: características da magia que o aprimoramento altera.
  enhancements?: { changes?: string[] }[];
  isTrick?: boolean;
};

export function validateSpellEnhancements({
  enhancements = [],
  isTrick = false,
}: SpellEnhancementsInput) {
  const errors: string[] = [];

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

type SpellCastingInput = {
  circle: number;
  isTrick?: boolean;
  manaSpent?: number;
  // Nível na classe que concede a magia ou, nas demais fontes, do personagem.
  casterLevel: number;
  manaLimitBonus?: number;
  spellSource?: string;
  spellType?: string;
  classId?: string;
  classPath?: string;
  armorCategory?: string;
  hasFreeHand?: boolean;
  canSpeak?: boolean;
  discreetMagic?: boolean;
  hasRequiredFocus?: boolean;
  isRitual?: boolean;
  canCastRitual?: boolean;
  concentration?: { type: string; damage?: number } | null;
};

export function validateSpellCasting({
  circle,
  isTrick = false,
  manaSpent = isTrick ? 0 : getSpellManaCost(circle),
  casterLevel,
  manaLimitBonus = 0,
  spellSource = "class",
  spellType = "arcane",
  classId,
  classPath,
  armorCategory = "none",
  hasFreeHand = true,
  canSpeak = true,
  discreetMagic = false,
  hasRequiredFocus = true,
  isRitual = false,
  canCastRitual = false,
  concentration = null,
}: SpellCastingInput) {
  const errors: string[] = [];
  const baseManaLimit = getMaximumSpellMana(casterLevel, manaLimitBonus);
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
  } else if (
    // O custo mínimo pode sempre ser pago, mesmo acima do limite.
    manaSpent > Math.max(maximumMana, isTrick ? 0 : getSpellManaCost(circle))
  ) {
    errors.push(`O limite de PM por magia é ${maximumMana}.`);
  }

  if (!discreetMagic && (!hasFreeHand || !canSpeak)) {
    errors.push(
      "A conjuração exige ao menos uma mão livre e capacidade de pronunciar palavras.",
    );
  }

  // Sem o foco, o Bruxo ainda lança a magia se passar em Misticismo (p. 37).
  const requiresFocusCheck =
    spellSource === "class" &&
    classId === "arcanist" &&
    classPath === "witch" &&
    !hasRequiredFocus;

  const ignoresArcaneArmor =
    discreetMagic || spellSource !== "class" || spellType !== "arcane";
  const ignoresLightArmor =
    armorCategory === "light" &&
    Boolean(
      spellcastingRules[classId as string]?.canCastInLightArmorWithoutCheck,
    );
  const requiresArmorCheck =
    !ignoresArcaneArmor && !ignoresLightArmor && armorCategory !== "none";

  // A penalidade de armadura vale para o teste, não para a CD (p. 170).
  const armorCheckDifficulty = requiresArmorCheck ? 20 + manaSpent : null;

  let concentrationCheckDifficulty = null;
  if (concentration?.type === "damage") {
    if (!Number.isInteger(concentration.damage) || concentration.damage! < 0) {
      errors.push(
        "O dano para o teste de concentração deve ser um inteiro não negativo.",
      );
    } else {
      concentrationCheckDifficulty = concentration.damage!;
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
    focusCheckDifficulty: requiresFocusCheck ? 20 + manaSpent : null,
    concentrationCheckDifficulty,
    requiresArcaneArmorCheck: requiresArmorCheck,
    ignoresGesturesAndWords: discreetMagic,
  };
}

// Arma Espiritual invoca a arma preferida da divindade: devotos de divindades
// sem arma preferida (Lena e Marah) não podem aprender a magia.
export function isSpellAllowedForDeity(
  spellId: string,
  deityId: string | null | undefined,
) {
  return !(
    spellId === "arma-espiritual" &&
    deities[deityId as string]?.cannotCastSpiritualWeapon
  );
}

type SpellcastingLoadoutInput = {
  classId: string;
  classLevel: number;
  classPath?: string;
  knownSpellIds?: string[];
  selectedSchools?: string[];
  additionalKnownSpells?: number;
  hasRequiredFocus?: boolean;
  hasGrimoire?: boolean;
  additionalAllowedSpellIds?: string[];
  deityId?: string | null;
};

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
}: SpellcastingLoadoutInput) {
  const progress = getSpellcastingProgress({
    classId,
    classLevel,
    classPath,
    selectedSchools,
  });
  const errors: string[] = [];
  // `getSpellcastingProgress` já recusou classe sem regras.
  const classRules = spellcastingRules[classId]!;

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
  const schoolFilter: readonly string[] = progress.selectedSchools;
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
    requiresFocus: Boolean(
      classRules.paths?.[classPath as string]?.requiresFocus,
    ),
    requiresGrimoire: Boolean(
      classRules.paths?.[classPath as string]?.requiresGrimoire,
    ),
    requiresBloodline: Boolean(
      classRules.paths?.[classPath as string]?.requiresBloodline,
    ),
    basicHeritageGranted: Boolean(
      classRules.paths?.[classPath as string]?.bloodlineGrantsBasicHeritage,
    ),
  };
}
