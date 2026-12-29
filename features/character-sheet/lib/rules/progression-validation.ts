import {
  getBloodlineGrantedPowerIds,
  getBloodlineSpellAccess,
  getBloodlineTier,
  resolveSorcererBloodline,
} from "./bloodlines.ts";
import { createIssues } from "./issues.ts";
import { normalizeCraftSpecialization, toCraftSkillIds } from "./craft.ts";
import { calculateSkillBonus, getSkillAttribute } from "./calculations.ts";
import {
  AUTOMATON_TYPES,
  GENERAL_PARTNER_TYPES,
  getGrantedPartnerEntries,
  getPartnerEffects,
  getPowerPartnerBonuses,
  resolvePartnerEntries,
  validatePartners,
} from "./partners.ts";
import {
  canChooseDeity,
  evaluateRequirements,
  hasMutuallyExclusiveSelections,
  type Requirement,
} from "./choices.ts";
import {
  evaluateClassPowerRequirements,
  getAvailableClassPowers,
  type ClassPowerCharacter,
} from "./class-powers.ts";
import {
  ATTRIBUTE_IDS,
  CHARACTER_TIERS,
  SPELL_SCHOOL_IDS,
  SPELLCASTING_CLASS_IDS,
} from "./constants.ts";
import {
  arcanistFamiliarOptions,
  barbarianTotems,
  classPowers,
  druidAnimalCompanionTypes,
  druidWildShapeForms,
  type ClassPower,
  type ClassPowerEffect,
} from "@/features/character-sheet/lib/rules/data/class-powers/index.ts";
import { getClassLevelFeatures } from "@/features/character-sheet/lib/rules/data/class-progressions.ts";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";
import { getDevotionClassId } from "@/features/character-sheet/lib/rules/data/class-variants.ts";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.ts";
import { generalPowers } from "@/features/character-sheet/lib/rules/data/general-powers.ts";
import {
  getStartingGeneralPowers,
  type SelectedPowers,
} from "./progression-selections.ts";
import { grantedPowers } from "@/features/character-sheet/lib/rules/data/granted-powers.ts";
import {
  BROAD_DEVOTION_CLASS_IDS,
  getBroadDevotion,
  getBroadDevotionMana,
  getMinorDeityMana,
  getRequiredGrantedPowerCount,
  validateDevotionExtras,
} from "./devotion.ts";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.ts";
import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.ts";
import { racePowers } from "@/features/character-sheet/lib/rules/data/race-powers.ts";
import { tormentaPowers } from "@/features/character-sheet/lib/rules/data/tormenta-powers.ts";
import {
  collectTrainerBuild,
  getTrainerFeatureChoices,
  trainerMascots,
} from "./trainer.ts";
import { calculateEquipmentLoad } from "./equipment.ts";
import {
  collectOwnedRacePowers,
  getArmorWornItemAdjustment,
  getRacePowerEffects,
  getSpellcastingKeyAttribute,
  getRacePowerTier,
  parseClassPowerRef,
  validateLevelRacePower,
  type LevelRacePowerInput,
  type RacePowerChoice,
} from "./race-powers.ts";
import {
  getOriginDynamicBonuses,
  getOriginConditionalDefense,
  combineOriginEffects,
  getGrantedPowerEffects,
  getOriginEffects,
  mergeOriginEffects,
} from "./origin-effects.ts";
import { getSuraggelHeritageEffects } from "./suraggel-heritage.ts";
import { getAgeEffects, getBlockedAttributeIncreases } from "./age.ts";
import {
  getDivineGiftEffects,
  getMiracleCircle,
  validateDivineGiftChoice,
} from "./divine-gifts.ts";
import {
  DIVINE_STATUS_RANGE,
  PLAYER_DIVINE_NATURE,
  divineGifts,
  type DivineGift,
} from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/divine-gifts.ts";
import {
  getDistinctionEffects,
  getEffectiveDistinctionIds,
  validateDistinctionPowerOptions,
} from "./distinctions.ts";
import {
  DISTINCTION_MINIMUM_LEVEL,
  distinctionPowers,
  distinctions,
  type DistinctionPower,
} from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";
import {
  collectProficiencies,
  getChoosableProficiencies,
} from "./proficiency.ts";
import {
  calculateMulticlassStats,
  getCharacterClassProgression,
  getPaladinVirtueManaBonus,
  type ClassChoicesById,
  type ClassLevels,
  type OwnedPower,
  type PowerChoice,
  type PowerChoiceType,
  type ProgressionLevel,
} from "./progression.ts";
import {
  getHighestArcaneCircle,
  getSpellcastingProgress,
  resolveSpellcastingLoadout,
} from "./spellcasting.ts";
import type {
  AttributeId,
  AttributeModifiers,
} from "@/features/character-sheet/lib/rules/data/attributes.ts";
import type { RaceSelections } from "@/features/character-sheet/lib/rules/data/races.ts";
import type {
  DraftEquipment,
  FeatureChoices,
  OriginSelections,
  PartnerOptions,
  PartnerSelection,
} from "./creation-draft.ts";

// Poder escolhido num nível, com a classe em que foi escolhido.
export type LevelPowerChoice = PowerChoice & {
  characterLevel: number;
  classId: string;
  classLevel: number;
};

// Escolhas de habilidade de classe de um nível.
export type LevelFeatureChoice = Pick<
  FeatureChoices,
  | "specialistSkillIds"
  | "prototype"
  | "explorer"
  | "knightPath"
  | "paladinBlessing"
> & {
  characterLevel: number;
  classId: string;
  classLevel: number;
  variantChoice?: { id: string; value: unknown };
};

// Usos especiais de perícia que os poderes dão.
type SkillTestOptions = {
  rerollWithAdvantage: { skillId: string; manaCost: number; roll: string }[];
  chooseTen: {
    skillId: string;
    manaCost: number;
    excludesAttackTests: boolean;
  }[];
};

type LevelFeatures = {
  characterLevel: number;
  classId: string;
  classLevel: number;
  features: string[];
};

type ChosenPowers = SelectedPowers & { options: OwnedPower[] };

// O que a validação lê de um poder que não é de classe.
type CatalogPower = {
  id: string;
  name: string;
  repeatable?: boolean;
  requirements?: Requirement;
  effect?: ClassPowerEffect;
};

type LevelCharacter = ClassPowerCharacter & {
  level: number;
  classIds: string[];
  trainedSkills: string[];
  proficiencies: string[];
};

const classPowersById = classPowers;

export function getCharacterTier(characterLevel: number) {
  return (
    CHARACTER_TIERS.find(
      ({ minLevel, maxLevel }) =>
        characterLevel >= minLevel && characterLevel <= maxLevel,
    ) || CHARACTER_TIERS[0]!
  );
}

type KnownSpellIdsInput = {
  classLevels: ClassLevels;
  classChoices: ClassChoicesById;
  knownSpellsByClass: Record<string, string[]>;
  selectedSchoolsByClass: Record<string, string[]>;
  powerChoices: LevelPowerChoice[];
  knownSpellIds: string[];
};

function getKnownSpellIdsAtProgression({
  classLevels,
  classChoices,
  knownSpellsByClass,
  selectedSchoolsByClass,
  powerChoices,
  knownSpellIds,
}: KnownSpellIdsInput) {
  const result = [...knownSpellIds];

  if (classLevels.arcanist! > 0) {
    result.push(
      ...getBloodlineSpellAccess(
        classChoices,
        getBloodlineTier(
          powerChoices
            .filter((choice) => choice.classId === "arcanist")
            .map(({ id }) => id),
        ),
      ).fixedSpellIds,
    );
  }

  for (const [classId, classLevel] of Object.entries(classLevels)) {
    if (!SPELLCASTING_CLASS_IDS.includes(classId)) {
      continue;
    }

    const classPath =
      classChoices[classId]?.path || classChoices[classId]?.magicPath;
    const selectedClassPowerChoices = powerChoices.filter(
      (choice) => choice.classId === classId && choice.type === "class",
    );
    const selectedClassPowerData = selectedClassPowerChoices.map((choice) =>
      (classPowers[classId] || []).find(({ id }) => id === choice.id),
    );
    let additionalKnownSpells = selectedClassPowerData.reduce(
      (total, power) =>
        total +
        (power?.effect?.additionalKnownSpells || 0) +
        (power?.effect?.learnOneDivineSpell || 0) +
        (power?.effect?.learnOneSpell ? 1 : 0) +
        (power?.effect?.learnSpell ? 1 : 0),
      0,
    );
    const fixedSpellIds = selectedClassPowerData
      .map((power) => power?.effect?.learnSpell)
      .filter((spellId) => typeof spellId === "string");
    if (classId === "arcanist") {
      const { fixedSpellIds: bloodlineSpellIds } = getBloodlineSpellAccess(
        classChoices,
        getBloodlineTier(selectedClassPowerChoices.map(({ id }) => id)),
      );

      additionalKnownSpells += bloodlineSpellIds.length;
      fixedSpellIds.push(...bloodlineSpellIds);
    }
    const optionSpellIds = selectedClassPowerChoices
      .map((choice) => choice.options?.spellId)
      .filter(Boolean) as string[];

    try {
      const spellProgress = getSpellcastingProgress({
        classId,
        classLevel,
        classPath,
        selectedSchools: selectedSchoolsByClass[classId] || [],
      });
      const manualSpellCount = Math.max(
        0,
        spellProgress.knownSpells +
          additionalKnownSpells -
          fixedSpellIds.length -
          optionSpellIds.length,
      );
      result.push(
        ...(knownSpellsByClass[classId] || []).slice(0, manualSpellCount),
        ...fixedSpellIds,
        ...optionSpellIds,
      );
    } catch {
      // Falta de caminho da classe ou de escola é apontada pela validação final.
    }
  }

  for (const choice of powerChoices) {
    if (choice.options?.spellId) {
      result.push(choice.options.spellId);
    }
    if (choice.id === "spirit-totem") {
      const totemSpell =
        barbarianTotems[choice.options?.totemId as string]?.spell;
      if (totemSpell) {
        result.push(totemSpell);
      }
    }
    const selectedClassPower = classPowers[choice.classId]?.find(
      ({ id }) => id === choice.id,
    );
    if (typeof selectedClassPower?.effect?.learnSpell === "string") {
      result.push(selectedClassPower.effect.learnSpell);
    }
  }

  return [...new Set(result)];
}

const requiredPowerOptions: Record<string, string[]> = {
  "school-specialist": ["schoolId"],
  familiar: ["familiarId"],
  "spirit-totem": ["totemId"],
  "animal-companion": ["companionType"],
  automaton: ["automatonType"],
  parceiro: ["partnerType"],
  "wild-shape": ["formId"],
  "favored-enemy": ["creatureType"],
  "weapon-specialization": ["weaponId"],
  "foco-em-arma": ["weaponId"],
  "foco-em-magia": ["schoolId"],
  "foco-em-pericia": ["skillId"],
  "magic-trick": ["spellId"],
  prayer: ["spellId"],
  mascot: ["mascotId"],
  "teach-trick": ["teachedTrick"],
};

function getPowerCatalog(
  type: PowerChoiceType,
): Readonly<Record<string, CatalogPower>> | null {
  if (type === "race") {
    return racePowers;
  }
  if (type === "general") {
    return generalPowers;
  }
  if (type === "tormenta") {
    return tormentaPowers;
  }
  if (type === "distinction") {
    return distinctionPowers;
  }
  if (type === "gift") {
    return divineGifts;
  }
  return null;
}

function powerChoicesAlreadySelected(
  selectedPowers: ChosenPowers,
  powerId: string,
  optionKey: string,
  value: unknown,
) {
  return Boolean(
    selectedPowers.options?.some(
      (choice) =>
        choice.id === powerId && choice.options?.[optionKey] === value,
    ),
  );
}

type PowerChoiceInput = {
  choice: PowerChoice;
  classId: string;
  character: LevelCharacter;
  selectedPowers: ChosenPowers;
  selectedClassPowers?: string[];
  attributeIncreaseSelections?: Record<string, Record<string, boolean>>;
  blockedAttributeIncreases?: readonly string[];
  racePowerContext?: Pick<
    LevelRacePowerInput,
    "raceId" | "raceChoices" | "previousChoices" | "characterLevel"
  > | null;
};

function validatePowerChoice({
  choice,
  classId,
  character,
  selectedPowers,
  selectedClassPowers = [],
  attributeIncreaseSelections = {},
  blockedAttributeIncreases = [],
  racePowerContext = null,
}: PowerChoiceInput) {
  if (
    !choice ||
    !["class", "general", "tormenta", "race", "distinction", "gift"].includes(
      choice.type,
    )
  ) {
    return "Escolha um poder válido para este nível.";
  }

  if (typeof choice.id !== "string" || !choice.id) {
    return "Informe o poder escolhido para este nível.";
  }

  // Poder de raça: pré-requisitos, patamar e informações extras próprios.
  if (choice.type === "race") {
    const raceError = validateLevelRacePower({
      // Quem chama sempre o informa.
      ...racePowerContext!,
      choice,
      classIds: character.classIds,
      character,
    });

    if (raceError) {
      return raceError;
    }

    const skillId = choice.options?.skillId;
    if (skillId && !character.trainedSkills.includes(skillId)) {
      return "Escolha uma perícia em que o personagem seja treinado.";
    }

    return null;
  }

  let power: ClassPower | CatalogPower | undefined;

  if (choice.type === "class") {
    power = (classPowers[classId] || []).find(({ id }) => id === choice.id);

    const available = getAvailableClassPowers(classId, {
      ...character,
      classPowerIds: selectedClassPowers,
    });

    if (!power || !available.some(({ id }) => id === choice.id)) {
      return `O poder de classe "${choice.id}" não está disponível para ${classes[classId]!.name} neste nível.`;
    }
  } else {
    const catalog = getPowerCatalog(choice.type);
    power = catalog?.[choice.id];

    if (!power) {
      return "O poder escolhido não pertence à categoria informada.";
    }

    const requirements = evaluateRequirements(power.requirements, {
      ...character,
      proficiencies:
        choice.id === "foco-em-arma"
          ? [...character.proficiencies, "chosen-weapon"]
          : character.proficiencies,
      powers: [
        ...selectedPowers.general,
        ...selectedPowers.class,
        ...selectedPowers.distinction,
        ...selectedPowers.gift,
      ],
      tormentaPowers: selectedPowers.tormenta,
    });

    if (!requirements.eligible) {
      return `Pré-requisitos não atendidos para ${power.name}: ${requirements.missing.join(", ")}.`;
    }

    if (choice.type === "gift") {
      const giftError = validateDivineGiftChoice(
        power as DivineGift,
        choice.options,
        {
          status: character.divineStatus,
          previousChoices: selectedPowers.options.filter(({ id }) =>
            Boolean(divineGifts[id]),
          ),
          trainedSkills: character.trainedSkills,
        },
      );
      if (giftError) {
        return giftError;
      }
    }

    if (choice.type === "distinction") {
      const optionError = validateDistinctionPowerOptions(
        power as DistinctionPower,
        choice.options,
        selectedPowers.options,
      );
      if (optionError) {
        return optionError;
      }
    }

    if (!power.repeatable && selectedPowers[choice.type].includes(choice.id)) {
      return `${power.name} não pode ser escolhido mais de uma vez.`;
    }
  }

  for (const optionKey of requiredPowerOptions[choice.id] || []) {
    if (
      typeof choice.options?.[optionKey] !== "string" ||
      !choice.options[optionKey].trim()
    ) {
      return "Complete as opções adicionais exigidas pelo poder escolhido.";
    }
  }

  const validOptionValues: Record<string, readonly string[]> = {
    skillId: Object.keys(skills),
    schoolId: SPELL_SCHOOL_IDS,
    familiarId: Object.keys(arcanistFamiliarOptions),
    totemId: Object.keys(barbarianTotems),
    companionType: Object.keys(druidAnimalCompanionTypes),
    automatonType: Object.keys(AUTOMATON_TYPES),
    partnerType: Object.keys(GENERAL_PARTNER_TYPES),
    formId: Object.keys(druidWildShapeForms),
    spellId: spells.map(({ id }) => id),
    mascotId: Object.keys(trainerMascots),
  };
  for (const [optionKey, validValues] of Object.entries(validOptionValues)) {
    if (
      choice.options?.[optionKey] &&
      !validValues.includes(choice.options[optionKey] as string)
    ) {
      return "Escolha uma opção válida para o poder selecionado.";
    }
  }

  if (requiredPowerOptions[choice.id]) {
    const optionKey = requiredPowerOptions[choice.id]![0]!;
    // A opção obrigatória foi conferida acima.
    const selectedOption = choice.options![optionKey];
    const repeatedOption = powerChoicesAlreadySelected(
      selectedPowers,
      choice.id,
      optionKey,
      selectedOption,
    );
    if (repeatedOption) {
      return "Esta opção já foi escolhida para o poder selecionado.";
    }
  }

  if (
    choice.id === "magic-trick" ||
    choice.id === "prayer" ||
    (power.effect?.learnSpell && typeof power.effect.learnSpell === "object")
  ) {
    const selectedSpell = spells.find(
      ({ id }) => id === choice.options?.spellId,
    );
    let isValidSpell = Boolean(selectedSpell);

    if (choice.id === "magic-trick") {
      isValidSpell =
        isValidSpell &&
        selectedSpell!.type === "arcane" &&
        selectedSpell!.circle === 1;
    } else if (choice.id === "prayer") {
      isValidSpell =
        isValidSpell &&
        selectedSpell!.type === "divine" &&
        selectedSpell!.circle === 1;
    } else if (
      power.effect?.learnSpell &&
      typeof power.effect.learnSpell === "object"
    ) {
      const spellRule = power.effect.learnSpell;
      const allowedSchools = Array.isArray(spellRule.school)
        ? spellRule.school
        : [spellRule.school];
      const allowedTypes = Array.isArray(spellRule.type)
        ? spellRule.type
        : [spellRule.type];
      isValidSpell =
        isValidSpell &&
        (!allowedSchools[0] ||
          allowedSchools.includes(selectedSpell!.school)) &&
        (!allowedTypes[0] || allowedTypes.includes(selectedSpell!.type));
    }

    if (!isValidSpell) {
      return "Escolha uma magia que atenda aos requisitos do poder selecionado.";
    }
  }

  if (choice.id === "foco-em-pericia") {
    const skillId = choice.options?.skillId;
    if (
      !skills[skillId as string] ||
      ["fight", "aim"].includes(skillId as string) ||
      !character.trainedSkills.includes(skillId as string)
    ) {
      return "Foco em Perícia exige uma perícia treinada, exceto Luta e Pontaria.";
    }
  }

  if (choice.id === "skill-mastery") {
    const skillIds = choice.options?.skillIds;
    const expectedCount = Math.max(0, character.attributes?.intelligence || 0);
    if (
      !Array.isArray(skillIds) ||
      skillIds.length !== expectedCount ||
      new Set(skillIds).size !== skillIds.length ||
      skillIds.some(
        (skillId) =>
          !skills[skillId] || !character.trainedSkills.includes(skillId),
      )
    ) {
      return `Maestria em Perícia exige escolher exatamente ${expectedCount} perícia(s) treinada(s), diferentes entre si.`;
    }
  }

  if (power.effect?.attributeBonus) {
    const attributeId = choice.options?.attributeId as AttributeId;
    if (!ATTRIBUTE_IDS.includes(attributeId)) {
      return "Escolha um atributo válido para o poder Aumento de Atributo.";
    }

    if (blockedAttributeIncreases.includes(attributeId)) {
      return "Pela idade do personagem, o poder Aumento de Atributo não pode ser usado em Força, Destreza ou Constituição.";
    }

    const tier = getCharacterTier(character.level);
    if (attributeIncreaseSelections[tier.id]?.[attributeId]) {
      return `Aumento de Atributo só pode aumentar o mesmo atributo uma vez por patamar (${tier.label}).`;
    }
  }

  return null;
}

type CharacterProgressionInput = {
  levels?: ProgressionLevel[];
  attributes?: AttributeModifiers;
  raceId?: string | null;
  raceChoices?: RaceSelections;
  gender?: string;
  specialDevoteeGroup?: string;
  lenaClericHasGivenBirth?: boolean;
  openDevotions?: boolean;
  ageBracket?: string;
  ageComplications?: string[];
  classChoices?: ClassChoicesById;
  primaryClassId?: string;
  trainedSkills?: string[];
  craftSkillIds?: string[];
  proficiencies?: string[];
  deity?: string | null;
  deityPowers?: string[];
  worshipGood?: boolean;
  worshipPantheon?: boolean;
  worshipArton?: boolean;
  fundamentalist?: boolean;
  fundamentalistDogmaKind?: string;
  fundamentalistPowerId?: string;
  pantheonEnergy?: string;
  knownSpellIds?: string[];
  knownSpellsByClass?: Record<string, string[]>;
  selectedSchoolsByClass?: Record<string, string[]>;
  equipment?: Partial<DraftEquipment>;
  originId?: string | null;
  originSelections?: OriginSelections;
  distinctionIds?: string[];
  divineStatus?: number;
  partners?: PartnerSelection[];
  originPartners?: Record<string, PartnerOptions>;
  originPowers?: string[];
  grantedPartners?: Record<string, PartnerOptions>;
  startingPowerIds?: string[];
};

/**
 * Valida o histórico de níveis do personagem, em ordem, inclusive com mais de
 * uma classe. O primeiro nível em uma classe nova dá as habilidades do 1º nível
 * dela, mas não um poder de classe nem as perícias e proficiências iniciais. A
 * escolha de poder começa no 2º nível da classe.
 */
export function validateCharacterProgression({
  levels = [],
  attributes = {},
  raceId,
  raceChoices = {},
  gender,
  specialDevoteeGroup,
  lenaClericHasGivenBirth = false,
  openDevotions = false,
  ageBracket = "young",
  ageComplications = [],
  classChoices = {},
  primaryClassId,
  trainedSkills = [],
  craftSkillIds = [],
  proficiencies = [],
  deity = null,
  deityPowers = [],
  worshipGood = false,
  worshipPantheon = false,
  worshipArton = false,
  fundamentalist = false,
  fundamentalistDogmaKind = "",
  fundamentalistPowerId = "",
  pantheonEnergy,
  knownSpellIds = [],
  knownSpellsByClass = {},
  selectedSchoolsByClass = {},
  equipment = {},
  originId = null,
  originSelections = {},
  distinctionIds = [],
  divineStatus = 0,
  partners = [],
  originPartners = {},
  originPowers = [],
  grantedPartners = {},
  startingPowerIds = [],
}: CharacterProgressionInput = {}) {
  const errors: string[] = [];
  // Pendências que só a evolução confere e que pertencem a uma etapa da criação.
  const { issues, report } = createIssues();
  const reportStep = (field: string | null, ...messages: string[]) => {
    errors.push(...messages);
    report(field, ...messages);
  };

  if (
    !Number.isInteger(divineStatus) ||
    divineStatus < 0 ||
    divineStatus > DIVINE_STATUS_RANGE.maximum
  ) {
    reportStep("deity", "O status divino deve ficar entre 1 e 5.");
    divineStatus = 0;
  }
  if (divineStatus && deity) {
    reportStep(
      "deity",
      "Um deus menor perde qualquer devoção e é devoto de si mesmo: remova a divindade escolhida.",
    );
  }
  const classLevels: ClassLevels = {};

  if (
    !Array.isArray(distinctionIds) ||
    distinctionIds.some((id) => !distinctions[id]) ||
    new Set(distinctionIds).size !== distinctionIds.length
  ) {
    errors.push("Escolha apenas distinções válidas, sem repetir.");
    distinctionIds = [];
  }
  // A distinção escolhida nos níveis tem prioridade sobre a lista recebida
  // (que serve a fichas antigas e a testes).
  const usesLevelDistinctions = levels.some(({ distinctionId }) =>
    Boolean(distinctionId),
  );
  if (usesLevelDistinctions) {
    distinctionIds = getEffectiveDistinctionIds(levels);
    levels.forEach(({ distinctionId }, position) => {
      if (!distinctionId) {
        return;
      }
      if (!distinctions[distinctionId]) {
        errors.push(`Nível ${position + 1}: distinção inválida.`);
      } else if (position + 1 < DISTINCTION_MINIMUM_LEVEL) {
        errors.push(
          `Nível ${position + 1}: distinções só podem ser escolhidas a partir do ${DISTINCTION_MINIMUM_LEVEL}º nível.`,
        );
      }
    });
    if (distinctionIds.some((id) => !distinctions[id])) {
      distinctionIds = [];
    }
  }
  const getDistinctionIdsAt = (position: number) =>
    usesLevelDistinctions
      ? getEffectiveDistinctionIds(levels.slice(0, position + 1))
      : distinctionIds;
  if (distinctionIds.length && levels.length < DISTINCTION_MINIMUM_LEVEL) {
    errors.push(
      `Distinções exigem personagem de nível ${DISTINCTION_MINIMUM_LEVEL} ou superior.`,
    );
  }
  const effectiveAttributes = { ...attributes };
  const effectiveTrainedSkills = [...trainedSkills];
  // Ofícios específicos (criação e Treinamento em Perícia), para pré-requisitos.
  const effectiveCraftSkillIds = [...craftSkillIds];
  const effectiveProficiencies = [...proficiencies];
  const selectedPowers: ChosenPowers = {
    class: [],
    general: [],
    tormenta: [],
    race: [],
    distinction: [],
    gift: [],
    options: [],
  };
  const racePowerChoices: RacePowerChoice[] = [];
  const selectedClassPowersByClass: Record<string, string[]> = {};

  // Poderes gerais recebidos na criação entram como já escolhidos.
  selectedPowers.general.push(
    ...getStartingGeneralPowers({
      originSelections,
      raceChoices,
      startingPowerIds,
    }),
  );

  // Futura Lenda: o poder de classe da origem já pertence ao personagem.
  const originClassPower =
    originId && originSelections.classPower
      ? parseClassPowerRef(originSelections.classPower)
      : null;

  if (originClassPower) {
    selectedClassPowersByClass[originClassPower.classId] = [
      originClassPower.powerId,
    ];
  }
  let effectiveKnownSpellIds = [...knownSpellIds];
  const attributeIncreaseSelections: Record<
    string,
    Record<string, boolean>
  > = {};
  const powerChoices: LevelPowerChoice[] = [];
  const classFeaturesByLevel: LevelFeatures[] = [];
  const classFeatureChoicesByLevel: LevelFeatureChoice[] = [];
  const explorerTerrainImprovements: Record<string, number> = {};
  const spellcastingResults: Record<
    string,
    ReturnType<typeof resolveSpellcastingLoadout>
  > = {};

  if (!Array.isArray(levels) || levels.length === 0) {
    return {
      valid: false,
      errors: ["Informe a progressão do personagem a partir do 1º nível."],
      characterLevel: 0,
      classLevels,
      progression: null,
      stats: null,
      selectedPowers,
      effectiveAttributes,
      powerChoices,
      classFeaturesByLevel,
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
    const classLevel = classLevels[entry.classId]!;
    effectiveProficiencies.push(
      ...(
        classes[entry.classId]?.proficienciesByLevel?.[classLevel] || []
      ).filter((id) => !effectiveProficiencies.includes(id)),
    );

    if (characterLevel > 20) {
      continue;
    }

    const levelBenefits = getClassLevelFeatures(entry.classId, classLevel);

    const currentProgression = getCharacterClassProgression(classLevels);
    const classFeatures =
      currentProgression.classes
        .find(({ classId }) => classId === entry.classId)
        ?.levels.find(({ level }) => level === classLevel)?.features || [];

    classFeaturesByLevel.push({
      characterLevel,
      classId: entry.classId,
      classLevel,
      features: classFeatures,
    });

    const featureChoices: FeatureChoices = entry.featureChoices || {};

    if (entry.classId === "rogue" && classLevel === 1) {
      const specialistSkillIds = Array.isArray(
        featureChoices.specialistSkillIds,
      )
        ? featureChoices.specialistSkillIds
        : [];
      const requiredSpecialistSkills = Math.max(
        1,
        effectiveAttributes.intelligence || 0,
      );
      if (specialistSkillIds.length !== requiredSpecialistSkills) {
        errors.push(
          `Nível ${characterLevel}: Especialista exige escolher exatamente ${requiredSpecialistSkills} perícia(s) treinada(s).`,
        );
      }
      if (new Set(specialistSkillIds).size !== specialistSkillIds.length) {
        errors.push("As perícias de Especialista devem ser diferentes.");
      }
      if (
        specialistSkillIds.some(
          (skillId) => !effectiveTrainedSkills.includes(skillId),
        )
      ) {
        errors.push(
          "Especialista só pode escolher perícias nas quais o personagem seja treinado.",
        );
      }
      classFeatureChoicesByLevel.push({
        characterLevel,
        classId: entry.classId,
        classLevel,
        specialistSkillIds,
      });
    }

    if (entry.classId === "inventor" && classLevel === 1) {
      const prototype = featureChoices.prototype || {};
      if (
        !["superior-item", "alchemical-items"].includes(
          prototype.type as string,
        )
      ) {
        errors.push(
          `Nível ${characterLevel}: escolha o tipo de Protótipo do Inventor.`,
        );
      } else if (
        prototype.type === "superior-item" &&
        !prototype.description?.trim()
      ) {
        errors.push("Descreva o item superior do Protótipo.");
      } else if (prototype.type === "alchemical-items") {
        const items = Array.isArray(prototype.items) ? prototype.items : [];
        const invalidItems =
          items.length !== 10 ||
          items.some(
            (item) =>
              !item?.name?.trim() ||
              item.price === "" ||
              item.price === null ||
              item.price === undefined ||
              !Number.isFinite(Number(item.price)) ||
              Number(item.price) < 0,
          );
        const totalCost = items.reduce(
          (total, item) => total + Number(item?.price || 0),
          0,
        );
        if (invalidItems) {
          errors.push(
            "O Protótipo alquímico exige exatamente 10 itens com nome e preço válidos.",
          );
        } else if (totalCost > 500) {
          errors.push(
            "Os 10 itens alquímicos do Protótipo não podem ultrapassar T$ 500.",
          );
        }
      }
      classFeatureChoicesByLevel.push({
        characterLevel,
        classId: entry.classId,
        classLevel,
        prototype,
      });
    }

    if (entry.classId === "hunter" && [3, 7, 11, 15, 19].includes(classLevel)) {
      const explorer = featureChoices.explorer || {};
      const selectedTerrain = explorer.terrainId as string;
      const previousImprovementCount =
        explorerTerrainImprovements[selectedTerrain];
      const validTerrains = [
        "aquatic",
        "arctic",
        "hill",
        "desert",
        "forest",
        "mountain",
        "swamp",
        "plains",
        "underground",
        "urban",
        "tormenta",
      ];
      if (
        !["new", "improve"].includes(explorer.mode as string) ||
        !validTerrains.includes(selectedTerrain)
      ) {
        errors.push(
          `Nível ${characterLevel}: escolha um terreno válido para a habilidade Explorador.`,
        );
      } else if (explorer.mode === "new") {
        if (previousImprovementCount !== undefined) {
          errors.push(
            "Explorador não pode escolher novamente um terreno já selecionado.",
          );
        } else if (selectedTerrain === "tormenta" && classLevel < 11) {
          errors.push(
            "Área de Tormenta só pode ser escolhida a partir do 11º nível de Caçador.",
          );
        } else {
          explorerTerrainImprovements[selectedTerrain] = 0;
        }
      } else if (previousImprovementCount === undefined) {
        errors.push(
          "Só é possível aprimorar um terreno já escolhido por Explorador.",
        );
      } else {
        explorerTerrainImprovements[selectedTerrain]! += 1;
      }
      classFeatureChoicesByLevel.push({
        characterLevel,
        classId: entry.classId,
        classLevel,
        explorer,
      });
    }

    const variantChoice = classes[entry.classId]?.featureChoice;

    if (variantChoice && classLevel === variantChoice.level) {
      const selected = featureChoices[variantChoice.id];

      if (!variantChoice.options.some(({ id }) => id === selected)) {
        errors.push(
          `Nível ${characterLevel}: escolha ${variantChoice.label} (${classes[entry.classId]!.name}).`,
        );
      } else if (variantChoice.id === "learnedWeaponId") {
        effectiveProficiencies.push(selected as string);
      }
      classFeatureChoicesByLevel.push({
        characterLevel,
        classId: entry.classId,
        classLevel,
        variantChoice: { id: variantChoice.id, value: selected },
      });
    }

    if (entry.classId === "knight" && classLevel === 5) {
      if (!["bastion", "mount"].includes(featureChoices.knightPath as string)) {
        errors.push(
          `Nível ${characterLevel}: escolha o Caminho do Cavaleiro (Bastião ou Montaria).`,
        );
      }
      classFeatureChoicesByLevel.push({
        characterLevel,
        classId: entry.classId,
        classLevel,
        knightPath: featureChoices.knightPath,
      });
    }

    if (entry.classId === "paladin" && classLevel === 5) {
      if (
        !["sacred-aegis", "sacred-mount"].includes(
          featureChoices.paladinBlessing as string,
        )
      ) {
        errors.push(
          `Nível ${characterLevel}: escolha a Bênção da Justiça do Paladino.`,
        );
      }
      classFeatureChoicesByLevel.push({
        characterLevel,
        classId: entry.classId,
        classLevel,
        paladinBlessing: featureChoices.paladinBlessing,
      });
    }

    if (classLevel === 1) {
      const devotionClassId = getDevotionClassId(entry.classId, classes);
      if (entry.power) {
        errors.push(
          `O primeiro nível em ${classes[entry.classId]!.name} não concede escolha de poder de classe.`,
        );
      }
      if (entry.powerOptions && Object.keys(entry.powerOptions).length > 0) {
        errors.push(
          "Não há opções de poder para o primeiro nível de uma classe.",
        );
      }
      if (devotionClassId === "paladin" && !deity && !worshipGood) {
        errors.push(
          "O primeiro nível de paladino exige uma divindade ou o culto ao bem.",
        );
      }
      if (devotionClassId === "paladin" && deity && worshipGood) {
        errors.push(
          "O Paladino deve escolher uma divindade ou cultuar o bem, não ambos.",
        );
      }
      if (devotionClassId === "cleric" && !deity && !worshipPantheon) {
        errors.push(
          "O primeiro nível de clérigo exige devoção a uma divindade ou ao Panteão.",
        );
      }
      if (devotionClassId === "friar" && !deity && !worshipPantheon) {
        errors.push(
          "O primeiro nível de frade exige devoção a uma divindade ou ao Panteão.",
        );
      }
      if (devotionClassId === "friar" && deity && worshipPantheon) {
        errors.push(
          "O Frade deve escolher uma divindade ou cultuar o Panteão, não ambos.",
        );
      }
      if (devotionClassId === "druid" && !deity && !worshipArton) {
        errors.push(
          "O primeiro nível de druida exige devoção a uma divindade ou a Arton.",
        );
      }
      if (devotionClassId === "cleric" && deity && worshipPantheon) {
        errors.push(
          "O Clérigo deve escolher uma divindade ou cultuar o Panteão, não ambos.",
        );
      }
      continue;
    }

    if (!levelBenefits.classPowerChoice) {
      if (entry.power) {
        errors.push(
          `O ${classes[entry.classId]!.name} não concede escolha de poder neste nível de classe.`,
        );
      }
      continue;
    }

    if (!entry.power) {
      errors.push(`Escolha um poder para o ${characterLevel}º nível.`);
      continue;
    }

    const classFeatureChoices = classFeatureChoicesByLevel.reduce<
      Record<string, Record<string, string | undefined>>
    >((choices, choice) => {
      if (choice.knightPath) {
        choices[choice.classId] = {
          ...(choices[choice.classId] || {}),
          knightPath: choice.knightPath,
        };
      }
      if (choice.paladinBlessing) {
        choices[choice.classId] = {
          ...(choices[choice.classId] || {}),
          paladinBlessing: choice.paladinBlessing,
        };
      }
      return choices;
    }, {});
    if (classLevels.trainer) {
      classFeatureChoices.trainer = {
        ...(classFeatureChoices.trainer || {}),
        ...getTrainerFeatureChoices(levels.slice(0, index + 1)),
      };
    }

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
      classFeatureChoices,
      bloodlineId: classChoices.arcanist?.bloodlineId,
      worshipArton,
      specialDevoteeGroup,
      raceId,
      raceChoices,
      maximumSpellCircle: Math.max(
        currentProgression.maximumSpellCircle,
        getMiracleCircle(
          divineStatus,
          selectedPowers.options.filter(({ id }) => Boolean(divineGifts[id])),
        ),
      ),
      attributes: { ...effectiveAttributes },
      trainedSkills: [
        ...(effectiveTrainedSkills.includes("chosen-skill")
          ? effectiveTrainedSkills
          : [
              ...effectiveTrainedSkills,
              ...(effectiveTrainedSkills.length ? ["chosen-skill"] : []),
            ]),
        ...effectiveCraftSkillIds,
      ],
      proficiencies: effectiveProficiencies,
      deity,
      grantedPowers: deityPowers,
      knownSpellIds: effectiveKnownSpellIds,
      selectedSchoolsByClass,
      powers: [
        ...selectedPowers.general,
        ...selectedPowers.class,
        ...selectedPowers.distinction,
        ...selectedPowers.gift,
      ],
      tormentaPowers: [...selectedPowers.tormenta],
      classPowerIds: [...selectedPowers.class],
      distinctionIds: getDistinctionIdsAt(index),
      divineStatus,
      divineNature: divineStatus ? PLAYER_DIVINE_NATURE : "",
    };

    const error = validatePowerChoice({
      choice: entry.power,
      classId: entry.classId,
      character: {
        ...character,
        proficiencies: effectiveProficiencies,
      },
      selectedPowers,
      selectedClassPowers: selectedClassPowersByClass[entry.classId] || [],
      attributeIncreaseSelections,
      blockedAttributeIncreases: getBlockedAttributeIncreases(ageBracket),
      racePowerContext: {
        raceId,
        raceChoices,
        previousChoices: racePowerChoices,
        characterLevel,
      },
    });

    if (error) {
      errors.push(`Nível ${characterLevel}: ${error}`);
      continue;
    }

    selectedPowers[entry.power.type].push(entry.power.id);
    if (entry.power.type === "race") {
      racePowerChoices.push({
        id: entry.power.id,
        options: entry.power.options || {},
        tier: getRacePowerTier(characterLevel),
      });
    }
    powerChoices.push({
      characterLevel,
      classId: entry.classId,
      classLevel,
      ...entry.power,
    });
    selectedPowers.options.push({
      id: entry.power.id,
      options: entry.power.options || {},
    });

    if (entry.power.type === "class") {
      selectedClassPowersByClass[entry.classId] ||= [];
      selectedClassPowersByClass[entry.classId]!.push(entry.power.id);
    }

    const selectedPower =
      entry.power.type === "class"
        ? (classPowers[entry.classId] || []).find(
            ({ id }) => id === entry.power!.id,
          )
        : getPowerCatalog(entry.power.type)?.[entry.power.id];

    if (entry.power.id === "treinamento-em-pericia") {
      const skillId = entry.power.options?.skillId;
      const craftSpecialization = String(
        entry.power.options?.craftSpecialization || "",
      ).trim();
      const previousCrafts = powerChoices
        .slice(0, -1)
        .filter(
          (choice) =>
            choice.id === "treinamento-em-pericia" &&
            choice.options?.skillId === "craft",
        )
        .map((choice) =>
          normalizeCraftSpecialization(choice.options?.craftSpecialization),
        );

      // Ofício pode ser treinado de novo, desde que com outra especialização.
      if (skillId === "craft") {
        if (
          !craftSpecialization ||
          previousCrafts.includes(
            normalizeCraftSpecialization(craftSpecialization),
          )
        ) {
          errors.push(
            `Nível ${characterLevel}: escolha uma especialização de Ofício diferente das já escolhidas para Treinamento em Perícia.`,
          );
        } else {
          if (!effectiveTrainedSkills.includes("craft")) {
            effectiveTrainedSkills.push("craft");
          }
          effectiveCraftSkillIds.push(
            ...toCraftSkillIds([craftSpecialization]),
          );
        }
      } else if (
        !skills[skillId as string] ||
        effectiveTrainedSkills.includes(skillId as string)
      ) {
        errors.push(
          `Nível ${characterLevel}: escolha uma perícia válida ainda não treinada para Treinamento em Perícia.`,
        );
      } else {
        effectiveTrainedSkills.push(skillId as string);
      }
    }

    if (entry.power.id === "foco-em-pericia") {
      const skillId = entry.power.options?.skillId;
      const alreadyFocused = powerChoices
        .slice(0, -1)
        .some(
          (choice) =>
            choice.id === "foco-em-pericia" &&
            choice.options?.skillId === skillId,
        );
      if (
        !effectiveTrainedSkills.includes(skillId as string) ||
        alreadyFocused
      ) {
        errors.push(
          `Nível ${characterLevel}: Foco em Perícia exige uma perícia treinada ainda não escolhida para este poder.`,
        );
      }
    }

    if (entry.power.id === "proficiencia") {
      const proficiencyId = entry.power.options?.proficiencyId;
      if (
        typeof proficiencyId !== "string" ||
        !getChoosableProficiencies(effectiveProficiencies).includes(
          proficiencyId,
        )
      ) {
        errors.push(
          `Nível ${characterLevel}: escolha uma proficiência válida que o personagem ainda não possua.`,
        );
      } else {
        effectiveProficiencies.push(proficiencyId);
      }
    }

    if (entry.power.id === "foco-em-arma") {
      const weaponId = entry.power.options?.weaponId?.trim();
      const alreadyFocused = powerChoices
        .slice(0, -1)
        .some(
          (choice) =>
            choice.id === "foco-em-arma" &&
            choice.options?.weaponId === weaponId,
        );
      if (!weaponId || alreadyFocused) {
        errors.push(
          `Nível ${characterLevel}: informe uma arma válida ainda não escolhida para Foco em Arma.`,
        );
      }
    }

    // Dádivas de deus menor: +1 de atributo (Aprimoramento Divino) e perícias
    // treinadas (Ampliar Conhecimento).
    if (entry.power.id === "dadiva-aprimoramento-divino") {
      const attributeId = entry.power.options!.attributeId as AttributeId;
      effectiveAttributes[attributeId] =
        (effectiveAttributes[attributeId] || 0) + 1;
    }
    if (entry.power.id === "dadiva-ampliar-conhecimento") {
      for (const skillId of entry.power.options!.skillIds || []) {
        if (!effectiveTrainedSkills.includes(skillId)) {
          effectiveTrainedSkills.push(skillId);
        }
      }
    }

    if (selectedPower?.effect?.attributeBonus) {
      const attributeId = entry.power.options!.attributeId as AttributeId;
      const tier = getCharacterTier(characterLevel);
      attributeIncreaseSelections[tier.id] ||= {};
      attributeIncreaseSelections[tier.id]![attributeId] = true;
      effectiveAttributes[attributeId] =
        (effectiveAttributes[attributeId] || 0) +
        // Apoteose Celestial traz um objeto aqui, que a soma não trata.
        (selectedPower.effect.attributeBonus as number);
    }
  }

  // Herança superior da linhagem abençoada: +1 em Sabedoria.
  if (
    classChoices.arcanist?.magicPath === "sorcerer" &&
    classChoices.arcanist?.bloodlineId === "blessed" &&
    levels.some(
      (entry) =>
        entry.classId === "arcanist" &&
        entry.power?.type === "class" &&
        entry.power.id === "superior-heritage",
    )
  ) {
    effectiveAttributes.wisdom = (effectiveAttributes.wisdom || 0) + 1;
  }

  const bloodlineGrantedPowerIds =
    classChoices.arcanist?.magicPath === "sorcerer"
      ? getBloodlineGrantedPowerIds(
          classChoices,
          levels.filter((entry) => entry.classId === "arcanist").length,
        )
      : [];

  const effectivePrimaryClassId = primaryClassId || levels[0]?.classId;

  if (levels[0]?.classId && effectivePrimaryClassId !== levels[0].classId) {
    errors.push("A classe inicial deve corresponder à classe do 1º nível.");
  }

  const characterLevel = Object.values(classLevels).reduce(
    (total, level) => total + level,
    0,
  );

  const partnerEntries = resolvePartnerEntries({
    partners,
    originId,
    originPartners,
    originPowers,
    characterLevel,
    classLevels,
    grantedEntries: getGrantedPartnerEntries({
      powerChoices,
      classFeatureChoices: classFeatureChoicesByLevel,
      classLevels,
      characterLevel,
      granted: grantedPartners,
      deityPowers,
      giftIds: selectedPowers.gift,
      divineStatus,
    }),
  });

  // Variantes seguem a devoção da classe básica (Ermitão como Druida, Santo
  // como Paladino); o Usurpador não admite devoção.
  const devotionLevels: ClassLevels = {};
  for (const [classId, level] of Object.entries(classLevels)) {
    const devotionClassId = getDevotionClassId(classId, classes);

    if (devotionClassId) {
      devotionLevels[devotionClassId] =
        (devotionLevels[devotionClassId] || 0) + level;
    }
  }
  for (const classId of Object.keys(classLevels)) {
    const baseClassId = classes[classId]?.baseClassId;

    if (baseClassId && classLevels[baseClassId]) {
      errors.push(
        `${classes[classId]!.name} é uma variante de ${classes[baseClassId]!.name}: não é possível combinar as duas classes.`,
      );
    }
  }
  if (
    classLevels.usurper &&
    (deity || worshipGood || worshipPantheon || worshipArton)
  ) {
    errors.push(
      "O Usurpador não pode ter devoção a divindades nem a formas de culto.",
    );
  }

  if (worshipGood && !devotionLevels.paladin) {
    errors.push("Cultuar o bem é uma opção exclusiva do Paladino.");
  }
  if (
    worshipPantheon &&
    !BROAD_DEVOTION_CLASS_IDS.pantheon.some((id) => devotionLevels[id])
  ) {
    errors.push(
      "Cultuar o Panteão é uma opção exclusiva do Clérigo e do Frade.",
    );
  }
  if (
    worshipPantheon &&
    !["positive", "negative"].includes(pantheonEnergy as string)
  ) {
    errors.push(
      `Escolha a energia que o ${!devotionLevels.cleric && devotionLevels.friar ? "Frade" : "Clérigo"} do Panteão irá canalizar.`,
    );
  }
  if (!worshipPantheon && pantheonEnergy) {
    errors.push(
      "A energia canalizada só pode ser escolhida ao cultuar o Panteão.",
    );
  }
  if (deity && (worshipGood || worshipPantheon)) {
    errors.push("Escolha uma divindade ou uma forma de culto, não ambos.");
  }
  errors.push(
    ...validateDevotionExtras({
      classIds: Object.keys(devotionLevels),
      deityId: deity || "",
      worshipPantheon,
      worshipGood,
      worshipArton,
      fundamentalist,
      fundamentalistDogmaKind,
      fundamentalistPowerId,
    }),
  );
  if (fundamentalistPowerId) {
    selectedPowers.general.push(fundamentalistPowerId);
  }
  if (!deity && deityPowers.length > 0) {
    errors.push(
      "Escolha uma divindade antes de selecionar poderes concedidos.",
    );
  }
  if (deity) {
    const selectedDeity = deities[deity];
    if (!selectedDeity) {
      errors.push("Escolha uma divindade válida.");
    } else {
      const hasSecondGrantedPowerFeature = classFeaturesByLevel.some(
        ({ features }) => features.includes("blessed"),
      );
      const requiredDeityPowerCount = getRequiredGrantedPowerCount({
        deity: selectedDeity,
        hasTwoPowers: Boolean(
          devotionLevels.cleric ||
          devotionLevels.friar ||
          devotionLevels.druid ||
          hasSecondGrantedPowerFeature,
        ),
        fundamentalist,
      });
      if (deityPowers.length !== requiredDeityPowerCount) {
        errors.push(
          `Escolha exatamente ${requiredDeityPowerCount} poder(es) concedido(s) pela divindade.`,
        );
      }
      if (new Set(deityPowers).size !== deityPowers.length) {
        errors.push("Os poderes concedidos escolhidos devem ser diferentes.");
      }
      if (
        deityPowers.some(
          (powerId) => !selectedDeity.grantedPowers.includes(powerId),
        )
      ) {
        errors.push("Escolha poderes concedidos pela divindade selecionada.");
      }

      const eligibility = canChooseDeity({
        deityId: deity,
        raceId,
        lineage: raceChoices?.lineage,
        classIds: Object.keys(devotionLevels),
        gender,
        specialDevoteeGroup,
        lenaClericHasGivenBirth,
        openDevotions,
      });
      if (!eligibility.eligible) {
        errors.push(eligibility.reason);
      }

      const deityContext = {
        level: characterLevel,
        classLevels,
        classIds: Object.keys(classLevels),
        attributes: effectiveAttributes,
        trainedSkills: effectiveTrainedSkills,
        proficiencies: effectiveProficiencies,
        deity,
        grantedPowers: deityPowers,
        classFeatures: classFeaturesByLevel.flatMap(({ features }) => features),
        bloodlineId: classChoices.arcanist?.bloodlineId,
        worshipArton,
        specialDevoteeGroup,
        classPaths: Object.fromEntries(
          Object.entries(classChoices).map(([id, choices]) => [
            id,
            choices?.path || choices?.magicPath,
          ]),
        ),
        powers: [...selectedPowers.general, ...selectedPowers.class],
        tormentaPowers: selectedPowers.tormenta,
        knownSpellIds: effectiveKnownSpellIds,
      };
      if (
        hasMutuallyExclusiveSelections(
          deityPowers,
          selectedDeity.grantedPowers.map((powerId) => grantedPowers[powerId]!),
        )
      ) {
        reportStep(
          "deityPowers",
          "Não é possível escolher poderes concedidos mutuamente exclusivos.",
        );
      }

      for (const powerId of deityPowers) {
        const power = grantedPowers[powerId];
        if (!power) {
          continue;
        }
        const requirements = evaluateRequirements(
          power.requirements,
          deityContext,
        );
        if (!requirements.eligible) {
          reportStep(
            "deityPowers",
            `Pré-requisitos não atendidos para o poder concedido ${power.name}: ${requirements.missing.join(", ")}.`,
          );
        }
      }
    }
  }

  let progression: ReturnType<typeof getCharacterClassProgression> | null =
    null;
  let stats: ReturnType<typeof calculateMulticlassStats> | null = null;
  let equipmentLoad: ReturnType<typeof calculateEquipmentLoad> | null = null;
  let skillScores: Record<string, number | null> = {};
  let skillAttributes: Record<string, AttributeId> = {};
  let skillTestOptions: SkillTestOptions = {
    rerollWithAdvantage: [],
    chooseTen: [],
  };
  const explorerTerrainBonuses = Object.fromEntries(
    Object.entries(explorerTerrainImprovements).map(
      ([terrain, improvements]) => [
        terrain,
        Math.max(1, effectiveAttributes.wisdom || 0) + improvements * 2,
      ],
    ),
  );
  // Deformidade do Lefou: +2 em cada perícia escolhida (não é treinamento).
  const skillBonuses: Record<string, number> = {};
  if (raceId === "lefou") {
    for (const skillId of (raceChoices.deformitySkills as
      string[] | undefined) || []) {
      skillBonuses[skillId] = (skillBonuses[skillId] || 0) + 2;
    }
  }

  if (characterLevel > 0 && characterLevel <= 20) {
    try {
      progression = getCharacterClassProgression(classLevels);
    } catch (error) {
      errors.push((error as Error).message);
    }

    effectiveKnownSpellIds = getKnownSpellIdsAtProgression({
      classLevels,
      classChoices,
      knownSpellsByClass,
      selectedSchoolsByClass,
      powerChoices,
      knownSpellIds: effectiveKnownSpellIds,
    });

    if (
      classLevels.arcanist! > 0 &&
      classChoices.arcanist?.magicPath === "sorcerer"
    ) {
      const arcanistPowers = selectedClassPowersByClass.arcanist || [];
      const bloodlineTier = getBloodlineTier(arcanistPowers);
      const bloodline = resolveSorcererBloodline({
        bloodlineId: classChoices.arcanist.bloodlineId,
        tier: bloodlineTier,
        classLevel: classLevels.arcanist,
        characterChoices: {
          ...(classChoices.arcanist.bloodlineChoices || {}),
          spellIds: classChoices.arcanist.bloodlineChoices?.spellIds || [],
          hasImprovedHeritage: arcanistPowers.includes("improved-heritage"),
          wisdom: effectiveAttributes.wisdom,
          tormentaPowerCount: selectedPowers.tormenta.length,
        },
        knownSpellIds: effectiveKnownSpellIds,
      });
      reportStep(
        // Só o arcanista inicial escolhe a linhagem na criação.
        primaryClassId === "arcanist" ? "bloodline" : null,
        ...bloodline.errors.map((error) => `Linhagem sobrenatural: ${error}`),
      );
    }

    for (const [classId, classLevel] of Object.entries(classLevels)) {
      if (!SPELLCASTING_CLASS_IDS.includes(classId)) {
        continue;
      }

      const classPath =
        classChoices[classId]?.magicPath || classChoices[classId]?.path;
      const selectedClassPowerChoices = powerChoices.filter(
        (choice) => choice.classId === classId && choice.type === "class",
      );
      const selectedClassPowerData = selectedClassPowerChoices.map((choice) =>
        (classPowersById[classId] || []).find(({ id }) => id === choice.id),
      );
      let additionalKnownSpells = selectedClassPowerData.reduce(
        (total, power) =>
          total +
          (power?.effect?.additionalKnownSpells || 0) +
          (power?.effect?.learnOneDivineSpell || 0) +
          (power?.effect?.learnOneSpell ? 1 : 0) +
          (power?.effect?.learnSpell ? 1 : 0),
        0,
      );
      const fixedKnownSpellIds = selectedClassPowerData
        .map((power) => power?.effect?.learnSpell)
        .filter((spellId) => typeof spellId === "string");
      const additionalAllowedSpellIds: string[] = [];
      if (classId === "arcanist") {
        const bloodlineAccess = getBloodlineSpellAccess(
          classChoices,
          getBloodlineTier(selectedClassPowerChoices.map(({ id }) => id)),
        );

        additionalKnownSpells += bloodlineAccess.fixedSpellIds.length;
        fixedKnownSpellIds.push(...bloodlineAccess.fixedSpellIds);
        additionalAllowedSpellIds.push(...bloodlineAccess.allowedSpellIds);
      }
      const optionKnownSpellIds = selectedClassPowerChoices
        .map((choice) => choice.options?.spellId)
        .filter(Boolean) as string[];
      const allKnownSpellIds = [
        ...(knownSpellsByClass[classId] || []),
        ...fixedKnownSpellIds,
        ...optionKnownSpellIds,
      ];

      try {
        const spellcasting = resolveSpellcastingLoadout({
          classId,
          classLevel,
          classPath,
          knownSpellIds: allKnownSpellIds,
          selectedSchools: selectedSchoolsByClass[classId] || [],
          additionalKnownSpells,
          additionalAllowedSpellIds,
          deityId: deity,
        });
        spellcastingResults[classId] = spellcasting;
        errors.push(
          ...spellcasting.errors.map(
            (error) => `${classes[classId]!.name}: ${error}`,
          ),
        );
      } catch (error) {
        errors.push(`${classes[classId]!.name}: ${(error as Error).message}`);
      }
    }

    try {
      const manaBonusAttributes = new Set(
        powerChoices
          .filter((choice) => choice.type === "class")
          .map(
            (choice) =>
              (classPowers[choice.classId] || []).find(
                ({ id }) => id === choice.id,
              )?.effect?.manaBonus,
          )
          .filter((attributeId) =>
            ATTRIBUTE_IDS.includes(attributeId as AttributeId),
          ) as AttributeId[],
      );

      const originEffects = combineOriginEffects(
        combineOriginEffects(
          combineOriginEffects(
            getOriginEffects(originId, originSelections, {
              trainedSkills: effectiveTrainedSkills,
              raceId,
            }),
            getGrantedPowerEffects(
              [...(deity ? deityPowers : []), ...bloodlineGrantedPowerIds],
              {
                level: levels.length,
                attributes: effectiveAttributes,
              },
            ),
          ),
          getSuraggelHeritageEffects(raceId, raceChoices, {
            level: levels.length,
          }),
        ),
        getAgeEffects(
          { ageBracket, ageComplications },
          { level: levels.length },
        ),
      );
      const raceEffects = mergeOriginEffects(
        getRacePowerEffects(
          collectOwnedRacePowers(raceId, raceChoices, racePowerChoices),
        ),
        originEffects,
      );
      const keyAttribute = getSpellcastingKeyAttribute(
        classLevels,
        classChoices,
      );
      for (const { power } of raceEffects.borrowedClassPowers) {
        if (ATTRIBUTE_IDS.includes(power.effect?.manaBonus as AttributeId)) {
          manaBonusAttributes.add(power.effect!.manaBonus as AttributeId);
        }
      }

      equipmentLoad = calculateEquipmentLoad({
        proficiencies: collectProficiencies({
          base: [...effectiveProficiencies, ...originEffects.proficiencies],
          raceId,
          raceChoices,
          originEffects,
          selectedClassPowersByClass,
          deityId: deity,
          broadDevotion: getBroadDevotion({
            worshipPantheon,
            worshipGood,
            worshipArton,
          }),
        }),
        attributes: effectiveAttributes,
        equipment,
        generalPowerIds: selectedPowers.general,
        classIds: Object.keys(classLevels),
        hasDeity: Boolean(deity),
        deityId: deity || null,
        loadAttribute: raceEffects.loadAttribute || "strength",
        extraCapacity: raceEffects.loadCapacityBonus || 0,
        arcaneCircle: getHighestArcaneCircle(classLevels),
        extraWornItems:
          raceEffects.extraWornItem +
          getArmorWornItemAdjustment(raceId, raceChoices, equipment),
      });
      errors.push(...equipmentLoad.errors);
      // Bônus de atributo de itens litúrgicos (só para devotos do deus do item).
      for (const [attributeId, amount] of Object.entries(
        equipmentLoad.itemAttributeBonuses,
      ) as [AttributeId, number][]) {
        effectiveAttributes[attributeId] =
          (effectiveAttributes[attributeId] || 0) + amount;
      }
      const giftEffects = getDivineGiftEffects(
        divineStatus,
        selectedPowers.options.filter(({ id }) => Boolean(divineGifts[id])),
      );
      const partnerEffects = getPartnerEffects(partnerEntries);
      const powerPartnerBonuses = getPowerPartnerBonuses({
        powerChoices,
        classFeatureChoices: classFeatureChoicesByLevel,
        wearingArmor: equipmentLoad.wearingArmor,
      });
      const distinctionEffects = getDistinctionEffects({
        distinctionIds,
        distinctionPowerIds: selectedPowers.distinction,
        attributes: effectiveAttributes,
      });
      const originDynamic = getOriginDynamicBonuses(originEffects, {
        attributes: effectiveAttributes,
        level: characterLevel,
        wearingHeavyArmor: equipmentLoad.wearingHeavyArmor,
      });
      stats = calculateMulticlassStats({
        attributes: effectiveAttributes,
        classLevels,
        primaryClassId: effectivePrimaryClassId,
        classChoices,
        raceId,
        raceChoices,
        additionalManaBonusAttributes: [...manaBonusAttributes],
        additionalMana:
          raceEffects.additionalMana +
          distinctionEffects.mana +
          giftEffects.mana +
          getMinorDeityMana(
            deity ? deities[deity] : null,
            characterLevel,
            Boolean(
              devotionLevels.cleric ||
              devotionLevels.friar ||
              devotionLevels.druid ||
              classFeaturesByLevel.some(({ features }) =>
                features.includes("blessed"),
              ),
            ),
          ) +
          originDynamic.additionalMana +
          equipmentLoad.equipmentManaBonus +
          getBroadDevotionMana(
            getBroadDevotion({ worshipPantheon, worshipGood, worshipArton }),
            characterLevel,
          ) +
          getPaladinVirtueManaBonus(
            new Set(
              powerChoices
                .filter(
                  (choice) =>
                    choice.type === "class" &&
                    choice.classId === "paladin" &&
                    choice.id.startsWith("virtue-"),
                )
                .map(({ id }) => id),
            ).size,
          ),
        fanatic: selectedPowers.general.includes("fanatico"),
        additionalMovement:
          (selectedPowers.general.includes("atletico") ? 3 : 0) +
          raceEffects.originMovement,
        generalPowerIds: selectedPowers.general,
        otherDefense:
          raceEffects.defenseBonus +
          giftEffects.defense +
          partnerEffects.defense +
          powerPartnerBonuses.defense +
          equipmentLoad.itemDefenseBonus +
          getOriginConditionalDefense(originEffects, {
            equipment,
            classProficiencies: effectiveProficiencies,
          }),
        additionalHitPoints:
          (raceEffects.hitPointsFromKeyAttribute
            ? effectiveAttributes[keyAttribute] || 0
            : 0) +
          originDynamic.additionalHitPoints +
          distinctionEffects.hitPoints +
          giftEffects.hitPoints +
          equipmentLoad.itemHitPoints,
        additionalFlight: raceEffects.flight,
        armorDefense: equipmentLoad.armorDefense,
        shieldDefense: equipmentLoad.shieldDefense,
        wearingArmor: equipmentLoad.wearingArmor,
        wearingHeavyArmor: equipmentLoad.wearingHeavyArmor,
        armorIgnoresMovementPenalty: equipmentLoad.armorIgnoresMovementPenalty,
        overloaded: equipmentLoad.overloaded,
        armorSavingThrowBonuses: equipmentLoad.armorSavingThrowBonuses,
        maxDexterityInHeavyArmor: equipmentLoad.maxDexterityInHeavyArmor,
      });

      skillTestOptions = {
        rerollWithAdvantage: powerChoices
          .filter(
            (choice) =>
              choice.id === "foco-em-pericia" && choice.options?.skillId,
          )
          .map((choice) => ({
            skillId: choice.options!.skillId!,
            manaCost: 1,
            roll: "two-dice-keep-highest",
          })),
        chooseTen: powerChoices
          .filter(
            (choice) =>
              choice.id === "skill-mastery" &&
              Array.isArray(choice.options?.skillIds),
          )
          .flatMap((choice) =>
            choice.options!.skillIds!.map((skillId) => ({
              skillId,
              manaCost: 1,
              excludesAttackTests: true,
            })),
          ),
      };

      const powerSkillBonuses: Record<string, number> = {
        fortitude: selectedPowers.general.includes("vitalidade") ? 2 : 0,
        reflexes: selectedPowers.general.includes("esquiva") ? 2 : 0,
        will: selectedPowers.general.includes("vontade-de-ferro") ? 2 : 0,
        perception: selectedPowers.general.includes("sentidos-agucados")
          ? 2
          : 0,
      };

      const skillAttributeOverrides: Record<string, AttributeId> = {
        ...raceEffects.originSkillAttributes,
        ...(selectedPowers.general.includes("acrobatico")
          ? { athletics: "dexterity" }
          : {}),
        ...(raceEffects.fortitudeUsesKeyAttribute
          ? { fortitude: keyAttribute }
          : {}),
      };
      skillAttributes = Object.fromEntries(
        Object.keys(skills).map((skillId) => [
          skillId,
          getSkillAttribute({
            skillId,
            raceId,
            raceChoices,
            skillAttributeOverrides,
          }),
        ]),
      );
      // `equipmentLoad` foi calculado acima, neste mesmo bloco.
      skillScores = Object.fromEntries(
        Object.keys(skills).map((skillId) => {
          const trained = effectiveTrainedSkills.includes(skillId);
          const baseScore =
            skills[skillId]!.trainedOnly &&
            !trained &&
            !raceEffects.untrainedSkills.includes(skillId)
              ? null
              : calculateSkillBonus({
                  skillId,
                  attributes: effectiveAttributes,
                  level: characterLevel,
                  trained,
                  canUseUntrained:
                    raceEffects.untrainedSkills.includes(skillId),
                  armorPenalty: equipmentLoad!.armorPenalty,
                  nonProficiencyPenalty:
                    equipmentLoad!.nonProficientArmorPenalty,
                  wearingArmor: equipmentLoad!.wearingArmor,
                  otherBonus:
                    (powerSkillBonuses[skillId] || 0) +
                    (raceEffects.skillBonuses[skillId] || 0) +
                    (equipmentLoad!.armorSavingThrowBonuses?.[skillId] || 0) +
                    (equipmentLoad!.itemSkillBonuses?.[skillId] || 0) +
                    (distinctionEffects.skillBonuses[skillId] || 0) +
                    (giftEffects.skillBonuses[skillId] || 0) +
                    (partnerEffects.skillBonuses[skillId] || 0) +
                    (powerPartnerBonuses.skillBonuses[skillId] || 0) +
                    (["fortitude", "reflexes", "will"].includes(skillId)
                      ? giftEffects.savingThrows + partnerEffects.savingThrows
                      : 0) +
                    (distinctionEffects.skillAttributeBonuses[skillId] || 0) +
                    (equipmentLoad!.skillPenalties?.[skillId] || 0),
                  raceId,
                  raceChoices,
                  skillAttributeOverrides,
                });
          return [
            skillId,
            baseScore === null
              ? null
              : baseScore + (skillBonuses[skillId] || 0),
          ];
        }),
      );
    } catch (error) {
      errors.push((error as Error).message);
    }
  }

  // Cosmopolita: o poder de classe só vale com pelo menos 2 níveis nela e
  // com os pré-requisitos cumpridos no nível atual.
  if (originId === "cosmopolita" && originClassPower) {
    const classLevel = classLevels[originClassPower.classId] || 0;

    if (classLevel < 2) {
      reportStep(
        "originBenefits",
        `Cosmopolita: o poder de ${classes[originClassPower.classId]?.name || "classe"} exige pelo menos 2 níveis nessa classe. Escolha um poder geral ou suba de nível.`,
      );
    } else if (
      !evaluateClassPowerRequirements(
        originClassPower.classId,
        originClassPower.power,
        {
          attributes: effectiveAttributes,
          trainedSkills: effectiveTrainedSkills,
          classLevels,
          proficiencies: effectiveProficiencies,
          powers: [...selectedPowers.general, ...selectedPowers.class],
          classPowerIds: [...selectedPowers.class],
        },
      ).eligible
    ) {
      reportStep(
        "originBenefits",
        `Cosmopolita: pré-requisitos não atendidos para ${originClassPower.power.name} no nível atual.`,
      );
    }
  }

  reportStep(
    "partners",
    ...validatePartners({
      entries: partnerEntries,
      characterLevel,
      divineStatus,
      deityId: deity,
      classLevels,
      originId,
      originPartners,
    }),
  );

  const trainerBuild = classLevels.trainer
    ? collectTrainerBuild(levels.slice(0, 20))
    : null;
  if (trainerBuild) {
    errors.push(...trainerBuild.errors);
  }

  return {
    valid: errors.length === 0,
    errors: [...new Set(errors)],
    issues,
    trainerBuild,
    characterLevel,
    primaryClassId: effectivePrimaryClassId || null,
    classLevels,
    progression,
    stats,
    equipmentLoad,
    selectedPowers,
    effectiveAttributes,
    attributeIncreaseSelections,
    powerChoices,
    partnerEntries,
    classFeaturesByLevel,
    classFeatureChoicesByLevel,
    explorerTerrainBonuses,
    trainedSkills: effectiveTrainedSkills,
    craftSkillIds: [...new Set(effectiveCraftSkillIds)],
    proficiencies: effectiveProficiencies,
    skillScores,
    skillAttributes,
    skillBonuses,
    skillTestOptions,
    deityPowers,
    bloodlineGrantedPowerIds,
    selectedSchoolsByClass,
    spellcastingResults,
    knownSpellIds: [
      ...new Set([
        ...effectiveKnownSpellIds,
        ...(powerChoices
          .map((choice) => choice.options?.spellId)
          .filter(Boolean) as string[]),
      ]),
    ],
  };
}
