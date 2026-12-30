import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { CharacterCreation } from "@/features/character-sheet/hooks/use-character-draft.ts";
import type { ProgressionSummary } from "@/features/character-sheet/lib/creation-view.ts";
import {
  canChooseDeity,
  evaluateRequirements,
} from "@/features/character-sheet/lib/rules/choices.ts";
import type { ClassPowerCharacter } from "@/features/character-sheet/lib/rules/class-powers.ts";
import { SPELLCASTING_CLASS_IDS } from "@/features/character-sheet/lib/rules/constants.ts";
import {
  toCraftList,
  toCraftSkillIds,
} from "@/features/character-sheet/lib/rules/craft.ts";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";
import { getDevotionClassId } from "@/features/character-sheet/lib/rules/data/class-variants.ts";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.ts";
import { grantedPowers } from "@/features/character-sheet/lib/rules/data/granted-powers.ts";
import { PLAYER_DIVINE_NATURE } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/divine-gifts.ts";
import {
  DISTINCTION_MINIMUM_LEVEL,
  getEffectiveDistinctionIds,
  setLevelDistinction,
} from "@/features/character-sheet/lib/rules/distinctions.ts";
import {
  getRequiredGrantedPowerCount,
  hasTwoGrantedPowers,
} from "@/features/character-sheet/lib/rules/devotion.ts";
import {
  getClassLevels,
  getSelectedKnownSpellIds,
  getSelectedPowers,
  getStartingGeneralPowers,
  trimKnownSpells,
  withCreationFeatureChoices,
} from "@/features/character-sheet/lib/rules/progression-selections.ts";
import { getOriginEffects } from "@/features/character-sheet/lib/rules/origin-effects.ts";
import { withCommonProficiencies } from "@/features/character-sheet/lib/rules/proficiency.ts";
import { isAgeSmaller } from "@/features/character-sheet/lib/rules/age.ts";
import { validateCharacterProgression } from "@/features/character-sheet/lib/rules/progression-validation.ts";
import { getRacePowerTier } from "@/features/character-sheet/lib/rules/race-powers.ts";
import {
  getCharacterClassProgression,
  type ClassChoicesById,
  type PowerChoiceOptions,
  type PowerChoiceType,
  type ProgressionLevel,
} from "@/features/character-sheet/lib/rules/progression.ts";
import type {
  CharacterDraft,
  PrototypeChoice,
} from "@/features/character-sheet/lib/rules/creation-draft.ts";
import { getTrainerFeatureChoices } from "@/features/character-sheet/lib/rules/trainer.ts";

// Fichas antigas guardavam as distinções no rascunho, sem nível: a primeira
// passa a valer a partir do 5º nível, que atende a qualquer poder já escolhido.
function migrateLegacyDistinction(
  levels: ProgressionLevel[],
  legacyIds: string[] = [],
) {
  const [legacyId] = Array.isArray(legacyIds) ? legacyIds : [];

  if (
    !legacyId ||
    levels.some(({ distinctionId }) => distinctionId) ||
    levels.length < DISTINCTION_MINIMUM_LEVEL
  ) {
    return levels;
  }

  return levels.map((entry, position) =>
    position === DISTINCTION_MINIMUM_LEVEL - 1
      ? { ...entry, distinctionId: legacyId }
      : entry,
  );
}

type CharacterProgressionInput = {
  // Nenhum rascunho atual tem `knownSpellIds`.
  draft: CharacterDraft & { knownSpellIds?: string[] };
  creationValidation: CharacterCreation["validation"];
  onSpellSelectionChange: CharacterCreation["actions"]["setSpellSelection"];
  onSchoolSelectionChange: CharacterCreation["actions"]["setSchool"];
  onDeityPowersChange: (powerIds: string[]) => void;
  onDevotionRestrictionChange?: CharacterCreation["actions"]["set"];
  onInitialFeatureChoiceChange: (key: string, value: unknown) => void;
  onProgressionSummaryChange: (summary: ProgressionSummary) => void;
  initialLevels?: ProgressionLevel[];
  initialClassChoices?: ClassChoicesById;
};

function useCharacterProgression({
  draft,
  creationValidation,
  onSpellSelectionChange,
  onSchoolSelectionChange,
  onDeityPowersChange,
  onDevotionRestrictionChange,
  onInitialFeatureChoiceChange,
  onProgressionSummaryChange,
  initialLevels,
  initialClassChoices,
}: CharacterProgressionInput) {
  // `initialLevels` e `initialClassChoices` vêm de uma ficha importada e só
  // valem na montagem (o componente é remontado com outra `key` a cada import).
  const [storedLevels, setLevels] = useState(() =>
    migrateLegacyDistinction(
      initialLevels ?? [
        {
          classId: draft.classId,
          featureChoices: draft.classFeatureChoices || {},
        },
      ],
      draft.distinctionIds,
    ),
  );
  // As escolhas do 1º nível (protótipo, melhor amigo, especialista) são feitas no
  // rascunho, que continua mudando depois que a evolução já foi montada.
  const levels = useMemo(
    () =>
      withCreationFeatureChoices(
        storedLevels,
        draft.classId,
        draft.classFeatureChoices,
      ),
    [storedLevels, draft.classId, draft.classFeatureChoices],
  );
  const [localClassChoices, setClassChoices] = useState<ClassChoicesById>(
    // As escolhas do rascunho são de uma classe só, sem o id dela por fora.
    () =>
      initialClassChoices ??
      (draft.classChoices as ClassChoicesById | undefined) ??
      {},
  );
  // O caminho do Arcanista é escolhido na criação e pode mudar depois que a
  // evolução já foi montada; a criação é a fonte da verdade desse campo.
  const creationMagicPath = draft.classChoices?.magicPath;
  const classChoices = useMemo(
    () =>
      draft.classId === "arcanist" && creationMagicPath
        ? {
            ...localClassChoices,
            arcanist: {
              ...localClassChoices.arcanist,
              magicPath: creationMagicPath,
            },
          }
        : localClassChoices,
    [draft.classId, creationMagicPath, localClassChoices],
  );
  const deityId = draft.deityId || "";
  const deityPowers = useMemo(
    () => draft.deityPowers || [],
    [draft.deityPowers],
  );
  const worshipGood = Boolean(draft.worshipGood);
  const worshipPantheon = Boolean(draft.worshipPantheon);
  const worshipArton = Boolean(draft.worshipArton);
  // Memoizado: um array novo a cada renderização refaz toda a validação da
  // evolução, que reenvia o resumo ao rascunho e renderiza de novo, sem fim.
  const craftSpecialization =
    draft.originSpecialSelections?.craftSpecialization;
  const craftSkillIds = useMemo(
    () =>
      toCraftSkillIds([
        ...Object.values(draft.skillSpecializations || {}).flatMap(toCraftList),
        craftSpecialization,
      ]),
    [draft.skillSpecializations, craftSpecialization],
  );
  const fundamentalist = Boolean(draft.fundamentalist);
  const fundamentalistDogmaKind = draft.fundamentalistDogmaKind || "";
  const fundamentalistPowerId = draft.fundamentalistPowerId || "";
  const pantheonEnergy = draft.pantheonEnergy || "";
  const divineStatus = draft.divineStatus || 0;
  const partners = draft.partners;
  const originPartners = draft.originPartners;
  const originPowers = draft.originPowers;
  const grantedPartners = draft.grantedPartners;
  // Poderes que o personagem já tem desde a criação (Versátil, deformidade,
  // idade): contam como já escolhidos e como pré-requisito nos níveis.
  const startingPowerIds = useMemo(
    () =>
      [draft.versatilityPower, draft.deformityPower, draft.agePower].filter(
        Boolean,
      ),
    [draft.versatilityPower, draft.deformityPower, draft.agePower],
  );
  const distinctionIds = useMemo(
    () => getEffectiveDistinctionIds(levels),
    [levels],
  );
  const knownSpellsByClass = useMemo(
    () => draft.knownSpellsByClass || {},
    [draft.knownSpellsByClass],
  );
  const selectedSchoolsByClass = useMemo(
    () => draft.selectedSchoolsByClass || {},
    [draft.selectedSchoolsByClass],
  );
  const [showProgression, setShowProgression] = useState(false);

  const allSelectedKnownSpellIds = getSelectedKnownSpellIds(
    knownSpellsByClass,
    levels,
    classChoices,
  );

  const trainedSkills = useMemo(
    () => creationValidation.trainedSkills || [],
    [creationValidation.trainedSkills],
  );
  const proficiencies = useMemo(
    () => [
      ...withCommonProficiencies(classes[draft.classId]?.proficiencies),
      ...getOriginEffects(draft.originId, draft.originSpecialSelections)
        .proficiencies,
    ],
    [draft.classId, draft.originId, draft.originSpecialSelections],
  );
  const deity = deityId || null;

  const progression = useMemo(
    () =>
      validateCharacterProgression({
        levels,
        attributes: creationValidation.attributes,
        raceId: draft.raceId,
        raceChoices: {
          ...(draft.raceSelections || {}),
          deformitySkills: draft.deformitySkills || [],
          ageSmaller: isAgeSmaller(draft.ageBracket),
        },
        gender: draft.gender,
        specialDevoteeGroup: draft.specialDevoteeGroup,
        lenaClericHasGivenBirth: draft.lenaClericHasGivenBirth,
        openDevotions: Boolean(draft.openDevotions),
        ageBracket: draft.ageBracket,
        ageComplications: draft.ageComplications,
        classChoices,
        primaryClassId: draft.classId,
        trainedSkills,
        proficiencies,
        deity,
        deityPowers,
        worshipGood,
        worshipPantheon,
        worshipArton,
        craftSkillIds,
        fundamentalist,
        fundamentalistDogmaKind,
        fundamentalistPowerId,
        pantheonEnergy,
        knownSpellIds: draft.knownSpellIds || [],
        knownSpellsByClass,
        selectedSchoolsByClass,
        equipment: draft.equipment,
        originId: draft.originId,
        originSelections: draft.originSpecialSelections || {},
        distinctionIds,
        divineStatus,
        partners,
        originPartners,
        originPowers,
        grantedPartners,
        startingPowerIds,
      }),
    [
      distinctionIds,
      divineStatus,
      partners,
      originPartners,
      originPowers,
      grantedPartners,
      startingPowerIds,
      draft.originId,
      draft.originSpecialSelections,
      levels,
      creationValidation.attributes,
      draft.knownSpellIds,
      draft.raceId,
      draft.raceSelections,
      draft.deformitySkills,
      draft.gender,
      draft.specialDevoteeGroup,
      draft.lenaClericHasGivenBirth,
      draft.openDevotions,
      draft.ageBracket,
      draft.ageComplications,
      draft.classId,
      classChoices,
      trainedSkills,
      proficiencies,
      deity,
      deityPowers,
      worshipGood,
      worshipPantheon,
      worshipArton,
      craftSkillIds,
      fundamentalist,
      fundamentalistDogmaKind,
      fundamentalistPowerId,
      pantheonEnergy,
      knownSpellsByClass,
      selectedSchoolsByClass,
      draft.equipment,
    ],
  );

  // Estáveis (useCallback): vão no resumo, que o rascunho guarda.
  const updateClassChoice = useCallback<
    NonNullable<ProgressionSummary["updateClassChoice"]>
  >((classId, key, value) => {
    setClassChoices((current) => ({
      ...current,
      [classId]: { ...current[classId], [key]: value },
    }));
  }, []);

  const updateBloodlineChoice = useCallback<
    NonNullable<ProgressionSummary["updateBloodlineChoice"]>
  >((key, value) => {
    setClassChoices((current) => ({
      ...current,
      arcanist: {
        ...current.arcanist,
        bloodlineChoices: {
          ...current.arcanist?.bloodlineChoices,
          [key]: value,
        },
      },
    }));
  }, []);

  useEffect(() => {
    onProgressionSummaryChange({
      valid: progression.valid,
      errors: progression.errors,
      issues: progression.issues,
      characterLevel: progression.characterLevel,
      classLevels: progression.classLevels,
      partnerEntries: progression.partnerEntries,
      stats: progression.stats,
      equipmentLoad: progression.equipmentLoad,
      effectiveAttributes: progression.effectiveAttributes,
      trainedSkills: progression.trainedSkills,
      proficiencies: progression.proficiencies,
      skillScores: progression.skillScores,
      skillAttributes: progression.skillAttributes,
      classFeaturesByLevel: progression.classFeaturesByLevel,
      selectedPowers: progression.selectedPowers,
      powerChoices: progression.powerChoices,
      bloodlineGrantedPowerIds: progression.bloodlineGrantedPowerIds,
      trainerBuild: progression.trainerBuild,
      levels,
      classChoices: localClassChoices,
      updateClassChoice,
      updateBloodlineChoice,
    });
  }, [
    progression,
    levels,
    localClassChoices,
    updateClassChoice,
    updateBloodlineChoice,
    onProgressionSummaryChange,
  ]);

  // O rascunho guarda a distinção vigente (ficha, PDF e exportação a leem de lá).
  useEffect(() => {
    const current = draft.distinctionIds || [];

    if (
      current.length !== distinctionIds.length ||
      current.some((id, position) => id !== distinctionIds[position])
    ) {
      onDevotionRestrictionChange?.("distinctionIds", distinctionIds);
    }
  }, [distinctionIds, draft.distinctionIds, onDevotionRestrictionChange]);

  // Remover um nível, ou trocar a classe ou o poder dele, pode deixar magias a mais.
  // A ficha carregada só é mexida quando a pessoa altera a evolução.
  const loaded = useRef({ levels, classChoices });
  useEffect(() => {
    if (
      loaded.current.levels === levels &&
      loaded.current.classChoices === classChoices
    ) {
      return;
    }

    const trimmed = trimKnownSpells(
      knownSpellsByClass,
      selectedSchoolsByClass,
      levels,
      classChoices,
    );

    if (trimmed !== knownSpellsByClass) {
      onDevotionRestrictionChange?.("knownSpellsByClass", trimmed);
    }
  }, [
    levels,
    classChoices,
    knownSpellsByClass,
    selectedSchoolsByClass,
    onDevotionRestrictionChange,
  ]);

  const classLevels = progression.classLevels;
  const selectedPowers = progression.selectedPowers;
  const currentAttributes = progression.effectiveAttributes;

  function updateLevel(index: number, changes: Partial<ProgressionLevel>) {
    setLevels((current) =>
      current.map((entry, entryIndex) =>
        entryIndex === index ? { ...entry, ...changes } : entry,
      ),
    );
  }

  function getLevelContext(index: number) {
    const previousLevels = levels.slice(0, index + 1);
    const currentClassLevels = getClassLevels(previousLevels);
    const currentSelectedPowers = getSelectedPowers(
      levels.slice(0, index),
      getStartingGeneralPowers({
        originSelections: draft.originSpecialSelections || {},
        raceChoices: draft.raceSelections || {},
        startingPowerIds,
      }),
    );
    const currentClassId = levels[index]!.classId;
    const classLevel = currentClassLevels[currentClassId] || 0;
    const prefixLevels = previousLevels.map((entry, entryIndex) =>
      entryIndex === index
        ? { ...entry, power: undefined, featureChoices: undefined }
        : entry,
    );
    const prefixValidation = validateCharacterProgression({
      levels: prefixLevels,
      attributes: creationValidation.attributes,
      raceId: draft.raceId,
      raceChoices: {
        ...(draft.raceSelections || {}),
        deformitySkills: draft.deformitySkills || [],
        ageSmaller: isAgeSmaller(draft.ageBracket),
      },
      gender: draft.gender,
      specialDevoteeGroup: draft.specialDevoteeGroup,
      lenaClericHasGivenBirth: draft.lenaClericHasGivenBirth,
      openDevotions: Boolean(draft.openDevotions),
      ageBracket: draft.ageBracket,
      ageComplications: draft.ageComplications,
      classChoices,
      primaryClassId: draft.classId,
      trainedSkills,
      proficiencies,
      deity,
      deityPowers,
      worshipGood,
      worshipPantheon,
      worshipArton,
      craftSkillIds,
      fundamentalist,
      fundamentalistDogmaKind,
      fundamentalistPowerId,
      pantheonEnergy,
      originId: draft.originId,
      originSelections: draft.originSpecialSelections || {},
      distinctionIds: getEffectiveDistinctionIds(prefixLevels),
      divineStatus,
      partners,
      originPartners,
      originPowers,
      grantedPartners,
      startingPowerIds,
    });
    const classProgression = (() => {
      try {
        return getCharacterClassProgression(currentClassLevels);
      } catch {
        return null;
      }
    })();

    const classFeatureChoices = previousLevels.reduce<
      NonNullable<ClassPowerCharacter["classFeatureChoices"]>
    >((choices, entry) => {
      const selected = entry.featureChoices || {};
      if (selected.knightPath) {
        choices[entry.classId] = {
          ...(choices[entry.classId] || {}),
          knightPath: selected.knightPath,
        };
      }
      if (selected.paladinBlessing) {
        choices[entry.classId] = {
          ...(choices[entry.classId] || {}),
          paladinBlessing: selected.paladinBlessing,
        };
      }
      return choices;
    }, {});
    if (currentClassLevels.trainer) {
      classFeatureChoices.trainer = {
        ...(classFeatureChoices.trainer || {}),
        ...getTrainerFeatureChoices(
          previousLevels.map((entry, entryIndex) =>
            entryIndex === index ? { ...entry, power: undefined } : entry,
          ),
        ),
      };
    }

    return {
      classId: currentClassId,
      classLevel,
      classLevels: currentClassLevels,
      selectedPowers: currentSelectedPowers,
      // Poderes de raça já escolhidos (criação e níveis anteriores).
      racePowerContext: {
        raceId: draft.raceId,
        raceChoices: draft.raceSelections || {},
        previousChoices: levels.flatMap((entry, entryIndex) =>
          entryIndex < index && entry.power?.type === "race" && entry.power.id
            ? [
                {
                  id: entry.power.id,
                  options: entry.power.options || {},
                  tier: getRacePowerTier(entryIndex + 1),
                },
              ]
            : [],
        ),
        characterLevel: index + 1,
      },
      previousExplorerTerrainBonuses:
        prefixValidation.explorerTerrainBonuses || {},
      character: {
        level: index + 1,
        classLevels: currentClassLevels,
        classIds: Object.keys(currentClassLevels),
        classPaths: Object.fromEntries(
          Object.entries(classChoices).map(([id, choices]) => [
            id,
            choices?.path || choices?.magicPath,
          ]),
        ),
        classFeatures: classProgression?.classFeatures || [],
        classFeatureChoices,
        maximumSpellCircle: classProgression?.maximumSpellCircle || 0,
        attributes: prefixValidation.effectiveAttributes,
        attributeIncreaseSelections:
          prefixValidation.attributeIncreaseSelections,
        trainedSkills: [
          // Só falta quando não há nível algum, e aqui há pelo menos um.
          ...prefixValidation.trainedSkills!,
          ...(prefixValidation.craftSkillIds || craftSkillIds),
        ],
        proficiencies: prefixValidation.proficiencies,
        deity,
        grantedPowers: deityPowers,
        knownSpellIds: prefixValidation.knownSpellIds,
        powers: [
          ...currentSelectedPowers.general,
          ...currentSelectedPowers.class,
          ...currentSelectedPowers.distinction,
          ...currentSelectedPowers.gift,
        ],
        tormentaPowers: currentSelectedPowers.tormenta,
        classPowerIds: currentSelectedPowers.class,
        // Distinção vigente neste nível (escolhida neste ou em nível anterior).
        distinctionIds: getEffectiveDistinctionIds(previousLevels),
        divineStatus,
        divineNature: divineStatus ? PLAYER_DIVINE_NATURE : "",
      },
    };
  }

  function handleDistinctionChange(index: number, distinctionId: string) {
    setLevels((current) => setLevelDistinction(current, index, distinctionId));
  }

  function handleClassChange(index: number, classId: string) {
    updateLevel(index, { classId, power: undefined });
  }

  function handlePowerTypeChange(index: number, type: PowerChoiceType | "") {
    updateLevel(index, {
      power: type ? { type, id: "", options: {} } : undefined,
    });
  }

  function handlePowerChange(index: number, powerId: string) {
    const entry = levels[index]!;
    updateLevel(index, {
      power: powerId
        ? { ...entry.power!, id: powerId, options: {} }
        : { ...entry.power!, id: "", options: {} },
    });
  }

  function updatePowerOption(
    index: number,
    key: string,
    value: PowerChoiceOptions[string],
  ) {
    const entry = levels[index]!;
    updateLevel(index, {
      power: {
        ...entry.power!,
        options: { ...(entry.power?.options || {}), [key]: value },
      },
    });
  }

  function updateFeatureChoice(index: number, key: string, value: unknown) {
    const entry = levels[index]!;
    const nextFeatureChoices = {
      ...(entry.featureChoices || {}),
      [key]: value,
    };
    updateLevel(index, { featureChoices: nextFeatureChoices });
    if (index === 0) {
      onInitialFeatureChoiceChange(key, value);
    }
  }

  function updateNestedFeatureChoice(
    index: number,
    parentKey: string,
    key: string,
    value: unknown,
  ) {
    const entry = levels[index]!;
    const nextParent = {
      ...(entry.featureChoices?.[parentKey] || {}),
      [key]: value,
    };
    updateLevel(index, {
      featureChoices: {
        ...(entry.featureChoices || {}),
        [parentKey]: nextParent,
      },
    });
    if (index === 0) {
      onInitialFeatureChoiceChange(parentKey, nextParent);
    }
  }

  function updatePrototypeItem(
    index: number,
    itemIndex: number,
    key: "name" | "price",
    value: string,
  ) {
    const entry = levels[index]!;
    const items: NonNullable<PrototypeChoice["items"]> = [
      ...(entry.featureChoices?.prototype?.items || []),
    ];
    while (items.length < 10) {
      items.push({ name: "", price: "" });
    }
    items[itemIndex] = { ...items[itemIndex], [key]: value };
    updateNestedFeatureChoice(index, "prototype", "items", items);
  }

  function toggleSpecialistSkill(index: number, skillId: string) {
    const selected = levels[index]!.featureChoices?.specialistSkillIds || [];
    const next = selected.includes(skillId)
      ? selected.filter((id) => id !== skillId)
      : [...selected, skillId];
    updateFeatureChoice(index, "specialistSkillIds", next);
  }

  function updateSpellSelection(
    key: Parameters<typeof onSpellSelectionChange>[0],
    classId: string,
    index: number,
    value: string,
  ) {
    onSpellSelectionChange(key, classId, index, value);
  }

  function updateSelectedSchools(
    classId: string,
    schoolId: string,
    checked: boolean,
  ) {
    onSchoolSelectionChange(classId, schoolId, checked);
  }

  const spellcastingClasses = Object.entries(classLevels).filter(
    ([classId, level]) =>
      level > 0 &&
      SPELLCASTING_CLASS_IDS.includes(classId) &&
      (level > 1 || levels.findIndex((entry) => entry.classId === classId) > 0),
  );

  const devotionLevels: Record<string, number> = {};
  for (const [classId, level] of Object.entries(classLevels)) {
    const devotionClassId = getDevotionClassId(classId, classes);

    if (devotionClassId) {
      devotionLevels[devotionClassId] =
        (devotionLevels[devotionClassId] || 0) + level;
    }
  }
  const devotionClasses = Object.keys(devotionLevels).filter((classId) =>
    ["paladin", "cleric", "friar", "druid"].includes(classId),
  );
  const missingDevotionClasses = devotionClasses.filter((classId) => {
    if (classId === "paladin") {
      return !deity && !worshipGood;
    }
    if (classId === "cleric" || classId === "friar") {
      return !deity && !worshipPantheon;
    }
    return !deity && !worshipArton;
  });
  const deityEligibility = deity
    ? canChooseDeity({
        deityId: deity,
        raceId: draft.raceId,
        lineage: draft.raceSelections?.lineage,
        classIds: Object.keys(devotionLevels),
        gender: draft.gender,
        specialDevoteeGroup: draft.specialDevoteeGroup,
        lenaClericHasGivenBirth: draft.lenaClericHasGivenBirth,
        openDevotions: Boolean(draft.openDevotions),
      })
    : { eligible: true, reason: null, restrictiveClassIds: [] };
  const incompatibleDeityClasses = deityEligibility.restrictiveClassIds || [];
  const additionalDeityPowerRequired =
    Boolean(deity) &&
    hasTwoGrantedPowers(Object.keys(devotionLevels)) &&
    deityPowers.length < (fundamentalist ? 3 : 2) &&
    !deities[deity!]?.minor &&
    ["paladin", "cleric", "friar", "druid"].some(
      (classId) => levels.findIndex((entry) => entry.classId === classId) > 0,
    );
  const selectedDeity = deity ? deities[deity] : null;
  const deityPowerCount = deity
    ? getRequiredGrantedPowerCount({
        deity: selectedDeity,
        hasTwoPowers: hasTwoGrantedPowers(Object.keys(devotionLevels)),
        fundamentalist,
      })
    : 0;
  const deityPowerContext = {
    level: progression.characterLevel,
    classLevels,
    classIds: Object.keys(classLevels),
    classPaths: Object.fromEntries(
      Object.entries(classChoices).map(([id, choices]) => [
        id,
        choices?.path || choices?.magicPath,
      ]),
    ),
    classFeatures: progression.progression?.classFeatures || [],
    maximumSpellCircle: progression.progression?.maximumSpellCircle || 0,
    attributes: progression.effectiveAttributes,
    trainedSkills: progression.trainedSkills,
    proficiencies: progression.proficiencies,
    deity,
    grantedPowers: deityPowers,
    powers: [...selectedPowers.general, ...selectedPowers.class],
    tormentaPowers: selectedPowers.tormenta,
    knownSpellIds: progression.knownSpellIds || allSelectedKnownSpellIds,
  };
  const deityPowerOptions = (selectedDeity?.grantedPowers || []).map(
    (powerId) => {
      const power = grantedPowers[powerId];
      const requirements = power
        ? evaluateRequirements(power.requirements, deityPowerContext)
        : { eligible: false, missing: ["Poder concedido inválido"] };
      return {
        id: powerId,
        name: power?.name || powerId,
        eligible: requirements.eligible,
        missing: requirements.missing,
      };
    },
  );

  return {
    draft,
    creationValidation,
    onSpellSelectionChange,
    onSchoolSelectionChange,
    onDeityPowersChange,
    onDevotionRestrictionChange,
    onInitialFeatureChoiceChange,
    deityId,
    deityPowers,
    worshipGood,
    worshipPantheon,
    worshipArton,
    fundamentalist,
    fundamentalistDogmaKind,
    fundamentalistPowerId,
    pantheonEnergy,
    knownSpellsByClass,
    selectedSchoolsByClass,
    allSelectedKnownSpellIds,
    trainedSkills,
    proficiencies,
    deity,
    progression,
    classLevels,
    selectedPowers,
    currentAttributes,
    updateLevel,
    updateClassChoice,
    updateBloodlineChoice,
    getLevelContext,
    handleClassChange,
    handleDistinctionChange,
    handlePowerTypeChange,
    handlePowerChange,
    updatePowerOption,
    updateFeatureChoice,
    updateNestedFeatureChoice,
    updatePrototypeItem,
    toggleSpecialistSkill,
    updateSpellSelection,
    updateSelectedSchools,
    spellcastingClasses,
    devotionClasses,
    missingDevotionClasses,
    deityEligibility,
    incompatibleDeityClasses,
    additionalDeityPowerRequired,
    selectedDeity,
    deityPowerCount,
    deityPowerContext,
    deityPowerOptions,
    levels,
    setLevels,
    classChoices,
    setClassChoices,
    showProgression,
    setShowProgression,
  };
}

// O que a tela recebe deste hook.
export type CharacterProgressionState = ReturnType<
  typeof useCharacterProgression
>;

export default useCharacterProgression;
