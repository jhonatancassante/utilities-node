import {
  getFeatureLabel,
  getPowerName,
} from "@/features/character-sheet/lib/labels.js";
import { formatMissingPowerRequirement } from "@/features/character-sheet/lib/requirement-descriptions.js";
import { evaluateRequirements } from "@/features/character-sheet/lib/rules/choices.js";
import {
  ATTRIBUTE_IDS,
  ATTRIBUTE_POINT_BUY_COSTS,
  SPELL_SCHOOLS,
} from "@/features/character-sheet/lib/rules/constants.js";
import {
  getSelectedSkillIds,
  isPowerRepeatable,
} from "@/features/character-sheet/lib/rules/creation-selections.js";
import {
  craftMatches,
  getCraftName,
  normalizeCraftSpecialization,
  toCraftList,
} from "@/features/character-sheet/lib/rules/craft.js";
import { getRequiredGrantedPowerCount } from "@/features/character-sheet/lib/rules/devotion.js";
import { classPowers } from "@/features/character-sheet/lib/rules/data/class-powers/index.js";
import { getClassLevelFeatures } from "@/features/character-sheet/lib/rules/data/class-progressions.js";
import { getDevotionClassId } from "@/features/character-sheet/lib/rules/data/class-variants.js";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.js";
import { generalPowers } from "@/features/character-sheet/lib/rules/data/general-powers.js";
import { grantedPowers } from "@/features/character-sheet/lib/rules/data/granted-powers.js";
import { getOriginEffects } from "@/features/character-sheet/lib/rules/origin-effects.js";
import { withCommonProficiencies } from "@/features/character-sheet/lib/rules/proficiency.js";
import { originPowers } from "@/features/character-sheet/lib/rules/data/origin-powers.js";
import { racePowers } from "@/features/character-sheet/lib/rules/data/race-powers.js";
import { getRaceFeatureDetails } from "@/features/character-sheet/lib/rules/data/races.js";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.js";
import { tormentaPowers } from "@/features/character-sheet/lib/rules/data/tormenta-powers.js";

// A evolução devolve `{}` enquanto a criação ainda é inválida (por exemplo,
// sem os bônus flexíveis da raça). Só vale o conjunto que tem os seis atributos.
export function resolveSummaryAttributes(...candidates) {
  return (
    candidates.find(
      (attributes) =>
        attributes &&
        ATTRIBUTE_IDS.every((id) => Number.isFinite(attributes[id])),
    ) ?? null
  );
}

export const spellSchoolOptions = Object.entries(SPELL_SCHOOLS);

export const attributeValues = Object.keys(ATTRIBUTE_POINT_BUY_COSTS)
  .map(Number)
  .sort((a, b) => a - b);

export const sortedOptions = (catalog) =>
  Object.values(catalog).sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

export const skillOptions = sortedOptions(skills);
export const powerOptions = sortedOptions(generalPowers);
export const tormentaPowerOptions = sortedOptions(tormentaPowers);

// Valores derivados do rascunho que as seções da criação e o resumo
// precisam: perícias e poderes já escolhidos, opções disponíveis, requisitos
// que faltam e as linhas do resumo da ficha.
export function buildCreationView({
  draft,
  validation,
  selectedRace,
  selectedClass,
  selectedOrigin,
  selectedDeity,
  progressionSummary,
}) {
  const classSkillRules = selectedClass?.trainedSkills;
  const expectedClassSkills = classSkillRules?.choose || 0;
  const fixedSkills = [
    ...(classSkillRules?.fixed || []),
    ...(selectedRace?.traits?.fixedTrainedSkills || []),
  ];
  const getUnavailableSkillIds = (source) =>
    getSelectedSkillIds(draft, source, fixedSkills);
  const selectedPowerSources = {
    originPowers: draft.originPowers || [],
    deityPowers: draft.deityPowers || [],
    fundamentalistPower: draft.fundamentalistPowerId
      ? [draft.fundamentalistPowerId]
      : [],
    versatilityPower: draft.versatilityPower ? [draft.versatilityPower] : [],
    agePower: draft.agePower ? [draft.agePower] : [],
    deformityPower: draft.deformityPower ? [draft.deformityPower] : [],
    generalPower: draft.raceSelections.generalPower
      ? [draft.raceSelections.generalPower]
      : [],
    posthumousMemoryPower:
      draft.raceSelections.posthumousMemory?.type === "general-power"
        ? [draft.raceSelections.posthumousMemory.id]
        : [],
    combatPower: draft.originSpecialSelections.combatPower
      ? [draft.originSpecialSelections.combatPower]
      : [],
    tormentaPower: draft.originSpecialSelections.tormentaPower
      ? [draft.originSpecialSelections.tormentaPower]
      : [],
    gameMasterPower: draft.originSpecialSelections.gameMasterPower
      ? [draft.originSpecialSelections.gameMasterPower]
      : [],
  };
  const getUnavailablePowerIds = (source) =>
    Object.entries(selectedPowerSources)
      .filter(([key]) => key !== source)
      .flatMap(([, ids]) => ids)
      .filter((id) => id && !isPowerRepeatable(id));
  const intelligenceCount = Math.max(
    0,
    validation.attributes?.intelligence || 0,
  );
  const intelligenceOptions = skillOptions.filter(
    ({ id }) => !getUnavailableSkillIds("intelligenceSkills").includes(id),
  );
  const deityPowerCount = getRequiredGrantedPowerCount({
    deity: selectedDeity,
    hasTwoPowers: ["paladin", "cleric", "druid", "friar"].includes(
      getDevotionClassId(draft.classId, classes),
    ),
    fundamentalist: draft.fundamentalist,
  });
  const deityPowers = selectedDeity
    ? selectedDeity.grantedPowers
        .map((id) => grantedPowers[id])
        .filter(Boolean)
        .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
    : [];

  const classLevelFeatures = getClassLevelFeatures(draft.classId, 1).features;
  const selectedSkillIds = [
    ...fixedSkills,
    ...(draft.racialSkills || []),
    ...Object.values(draft.classSkillGroupSelections || {}),
    ...(draft.classSkills || []),
    ...(draft.intelligenceSkills || []),
    ...(draft.originSkills || []),
    ...(draft.versatilitySkills || []),
    draft.originSpecialSelections.gameMasterSkill,
    draft.raceSelections.posthumousMemory?.type === "trained-skill"
      ? draft.raceSelections.posthumousMemory.id
      : "",
  ].filter(Boolean);
  const craftSpecializationValues = [
    ...Object.values(draft.skillSpecializations || {}).flatMap(toCraftList),
    draft.originSpecialSelections.craftSpecialization,
  ]
    .filter(Boolean)
    .map((value) =>
      value
        .trim()
        .toLocaleLowerCase("pt-BR")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, ""),
    );
  const craftSpecializationSkillIds = Object.entries({
    alchemist: "craft-alchemist",
    scribe: "craft-scribe",
    armorer: "craft-armorer",
    artisan: "craft-artisan",
    cook: "craft-cook",
    engineer: "craft-engineer",
  })
    .filter(([specialization]) =>
      craftSpecializationValues.some((value) =>
        craftMatches(value, specialization),
      ),
    )
    .map(([, skillId]) => skillId);
  const selectedPowerIdsForRequirements =
    Object.values(selectedPowerSources).flat();
  const powerCharacter = {
    raceId: draft.raceId,
    raceChoices: draft.raceSelections,
    level: 1,
    classIds: [draft.classId],
    classLevels: { [draft.classId]: 1 },
    attributes: validation.attributes || {},
    trainedSkills: [
      ...selectedSkillIds,
      ...craftSpecializationSkillIds,
      ...(selectedSkillIds.length > 0 ? ["chosen-skill"] : []),
    ],
    proficiencies: [
      ...withCommonProficiencies(selectedClass?.proficiencies),
      ...getOriginEffects(draft.originId, draft.originSpecialSelections)
        .proficiencies,
    ],
    classFeatures: [...classLevelFeatures, ...(selectedRace?.features || [])],
    maximumSpellCircle: Math.max(
      0,
      ...classLevelFeatures
        .filter((id) => id.startsWith("spells-circle-"))
        .map((id) => Number(id.replace("spells-circle-", ""))),
    ),
    deity: draft.deityId || null,
    powers: selectedPowerIdsForRequirements.filter((id) =>
      Object.hasOwn(generalPowers, id),
    ),
    tormentaPowers: selectedPowerIdsForRequirements.filter((id) =>
      Object.hasOwn(tormentaPowers, id),
    ),
    grantedPowers: selectedPowerIdsForRequirements.filter((id) =>
      Object.hasOwn(grantedPowers, id),
    ),
  };
  const getPowerOptions = (options, source) =>
    options.map((option) => {
      const evaluation = evaluateRequirements(
        option.requirements || {},
        powerCharacter,
      );
      const unavailable = getUnavailablePowerIds(source).includes(option.id);

      return {
        ...option,
        disabled: unavailable,
        missingRequirements: evaluation.missing
          .map(formatMissingPowerRequirement)
          .sort((a, b) => {
            const aIsLevel = a.includes("nível de personagem");
            const bIsLevel = b.includes("nível de personagem");

            return Number(bIsLevel) - Number(aIsLevel);
          }),
      };
    });
  const selectedPowerIds = [
    ...(draft.originId === "amnesiac"
      ? ["gradual-memories", draft.originSpecialSelections.gameMasterPower]
      : draft.originPowers),
    draft.originSpecialSelections.combatPower,
    draft.originSpecialSelections.tormentaPower,
    ...draft.deityPowers,
    draft.fundamentalistPowerId,
    draft.versatilityPower,
    draft.deformityPower,
    draft.agePower,
    draft.raceSelections.generalPower,
    draft.raceSelections.posthumousMemory?.type === "general-power"
      ? draft.raceSelections.posthumousMemory.id
      : "",
  ].filter(Boolean);
  const selectedPowerCounts = selectedPowerIds.reduce((counts, id) => {
    counts.set(id, (counts.get(id) || 0) + 1);
    return counts;
  }, new Map());
  const selectedPowerNames = [...selectedPowerCounts.entries()].map(
    ([id, count]) => {
      const name = getPowerName(id);

      return count > 1 ? name + " (" + count + "x)" : name;
    },
  );
  const raceFeatureNames = getRaceFeatureDetails(
    draft.raceId,
    draft.raceSelections || {},
  ).map(({ name }) => name);
  const classFeatureNames = getClassLevelFeatures(
    draft.classId,
    1,
  ).features.map((id) => getFeatureLabel(id));
  const countCraft = (list) => list.filter((id) => id === "craft").length;
  const craftOf = (source, list) =>
    toCraftList(draft.skillSpecializations[source]).slice(0, countCraft(list));
  const craftSpecializationLabels = [
    ...craftOf("fixedClassSkills", fixedSkills),
    ...craftOf("racialSkills", draft.racialSkills),
    ...craftOf("classSkills", draft.classSkills),
    ...craftOf("intelligenceSkills", draft.intelligenceSkills),
    ...(draft.originSkills.includes("craft")
      ? selectedOrigin?.specializations?.length
        ? [draft.originSpecialSelections.craftSpecialization]
        : craftOf("originSkills", draft.originSkills)
      : []),
    ...craftOf("versatilitySkills", draft.versatilitySkills),
    ...craftOf("deformitySkills", draft.deformitySkills),
    ...(draft.originSpecialSelections.gameMasterSkill === "craft"
      ? craftOf("gameMasterSkill", ["craft"])
      : []),
    ...(draft.raceSelections.posthumousMemory?.type === "trained-skill" &&
    draft.raceSelections.posthumousMemory.id === "craft"
      ? craftOf("posthumousMemory", ["craft"])
      : []),
    ...(progressionSummary?.powerChoices || [])
      .filter(
        (choice) =>
          choice.id === "treinamento-em-pericia" &&
          choice.options?.skillId === "craft",
      )
      .map((choice) => choice.options?.craftSpecialization),
  ]
    .filter((value) => typeof value === "string" && value.trim())
    .map((value) => value.trim());
  const formattedCraftSpecializationLabels =
    craftSpecializationLabels.map(getCraftName);
  const skillSummaryRows = Object.keys(skills).flatMap((id) => {
    const trained = validation.trainedSkills.includes(id);
    const score = validation.skillScores[id];

    if (id === "craft" && formattedCraftSpecializationLabels.length > 0) {
      return formattedCraftSpecializationLabels.map((specialization, index) => {
        const racialBonus = validation.racialSkillSpecializationBonus;
        const specializationBonus =
          racialBonus &&
          normalizeCraftSpecialization(specialization) ===
            racialBonus.specialization
            ? racialBonus.bonus
            : 0;

        return {
          id: "craft-" + index,
          name: "Ofício (" + specialization + ")",
          trained,
          trainedOnly: true,
          specializationBonus,
          score:
            score === null || score === undefined
              ? score
              : score + specializationBonus,
        };
      });
    }

    return [
      {
        id,
        name: skills[id].name,
        trained,
        trainedOnly: skills[id].trainedOnly,
        score,
      },
    ];
  });

  const raceChoiceFields = Object.entries(selectedRace?.choices || {}).filter(
    ([id]) => {
      const condition = selectedRace?.conditionalChoices?.[id];

      return (
        !["versatile", "deformity", "origin"].includes(id) &&
        (!condition ||
          draft.raceSelections?.[condition.choice] === condition.equals ||
          (condition.orUnset && !draft.raceSelections?.[condition.choice]))
      );
    },
  );

  const summaryAttributes = resolveSummaryAttributes(
    progressionSummary?.effectiveAttributes,
    validation.attributes,
  );
  const summaryHitPoints =
    progressionSummary?.stats?.maximumHitPoints ??
    validation.derivedStats?.maximumHitPoints;
  const summaryMana =
    progressionSummary?.stats?.maximumMana ??
    validation.derivedStats?.maximumMana;
  const summaryEquipmentLoad =
    progressionSummary?.equipmentLoad ?? validation.equipmentLoad;
  const summaryMovement =
    progressionSummary?.stats?.movement ?? validation.derivedStats?.movement;
  const summaryDefense =
    progressionSummary?.stats?.defense ?? validation.derivedStats?.defense;
  const summaryLevel = progressionSummary?.characterLevel || 1;
  const summaryClassLabel = progressionSummary?.classLevels
    ? Object.entries(progressionSummary.classLevels)
        .map(
          ([classId, level]) => `${classes[classId]?.name || classId} ${level}`,
        )
        .join(" / ")
    : selectedClass?.name || "Classe";
  const summarySkillRows = skillSummaryRows.map((skill) => {
    const skillId = skill.id.startsWith("craft-") ? "craft" : skill.id;
    const progressionScore = progressionSummary?.skillScores?.[skillId];
    return {
      ...skill,
      attribute:
        progressionSummary?.skillAttributes?.[skillId] ??
        validation.skillAttributes[skillId] ??
        skills[skillId].attribute,
      trained:
        progressionSummary?.trainedSkills?.includes(skillId) ?? skill.trained,
      // O bônus racial vale só para o Ofício escolhido, não para todos.
      score: Number.isFinite(progressionScore)
        ? progressionScore + (skill.specializationBonus || 0)
        : skill.score,
    };
  });
  const progressionClassFeatureNames = progressionSummary?.classFeaturesByLevel
    ?.flatMap(({ features }) => features)
    .map((id) => getFeatureLabel(id));
  const summaryClassFeatureNames =
    progressionClassFeatureNames?.length > 0
      ? [...new Set(progressionClassFeatureNames)]
      : classFeatureNames;
  const progressionPowerNames = (progressionSummary?.powerChoices || []).map(
    ({ id, classId }) =>
      generalPowers[id]?.name ||
      racePowers[id]?.name ||
      tormentaPowers[id]?.name ||
      grantedPowers[id]?.name ||
      originPowers[id]?.name ||
      classPowers[classId]?.find((power) => power.id === id)?.name ||
      id,
  );
  const summaryPowerNames = [
    ...selectedPowerNames,
    ...progressionPowerNames.filter(
      (name) => name && !selectedPowerNames.includes(name),
    ),
  ];

  return {
    classSkillRules,
    expectedClassSkills,
    fixedSkills,
    getUnavailableSkillIds,
    selectedPowerSources,
    getUnavailablePowerIds,
    intelligenceCount,
    intelligenceOptions,
    deityPowerCount,
    deityPowers,
    classLevelFeatures,
    selectedSkillIds,
    craftSpecializationValues,
    craftSpecializationSkillIds,
    selectedPowerIdsForRequirements,
    powerCharacter,
    formatMissingPowerRequirement,
    getPowerOptions,
    selectedPowerIds,
    selectedPowerCounts,
    selectedPowerNames,
    raceFeatureNames,
    classFeatureNames,
    craftSpecializationLabels,
    formattedCraftSpecializationLabels,
    skillSummaryRows,
    raceChoiceFields,
    summaryAttributes,
    summaryHitPoints,
    summaryMana,
    summaryDefense,
    summaryEquipmentLoad,
    summaryMovement,
    summaryLevel,
    summaryClassLabel,
    summarySkillRows,
    progressionClassFeatureNames,
    summaryClassFeatureNames,
    progressionPowerNames,
    summaryPowerNames,
  };
}
