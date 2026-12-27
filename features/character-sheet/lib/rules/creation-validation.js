import { collectTrainerBuild } from "./trainer.js";
import { validateImageUrl } from "./character-image.js";
import {
  ATTRIBUTE_IDS,
  ATTRIBUTE_LABELS,
  FREE_ATTRIBUTE_MAX,
  FREE_ATTRIBUTE_MIN,
} from "./constants.js";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.js";
import { getDevotionClassId } from "@/features/character-sheet/lib/rules/data/class-variants.js";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.js";
import { generalPowers } from "@/features/character-sheet/lib/rules/data/general-powers.js";
import { grantedPowers } from "@/features/character-sheet/lib/rules/data/granted-powers.js";
import {
  BROAD_DEVOTION_CLASS_IDS,
  getBroadDevotion,
  getBroadDevotionMana,
  getMinorDeityMana,
  getRequiredGrantedPowerCount,
  validateDevotionExtras,
} from "./devotion.js";
import { origins } from "@/features/character-sheet/lib/rules/data/origins.js";
import { racePowers } from "@/features/character-sheet/lib/rules/data/race-powers.js";
import { races } from "@/features/character-sheet/lib/rules/data/races.js";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.js";
import { tormentaPowers } from "@/features/character-sheet/lib/rules/data/tormenta-powers.js";
import {
  applyRaceModifiers,
  calculateMulticlassStats,
  calculateSkillBonus,
  getSkillAttribute,
  canChooseDeity,
  convertRollToAttribute,
  calculateEquipmentLoad,
  resolveClassSkillSelection,
  resolveHumanVersatility,
  resolveLefouDeformity,
  resolveOriginBenefits,
  resolveRaceChoices,
  validateKhalmyrAttributes,
  validatePointBuy,
  validateRolledAttributes,
} from "./index.js";
import {
  evaluateRequirements,
  getRaceBonusSkillCount,
  raceAllowsOrigin,
} from "./choices.js";
import { getSuraggelHeritageEffects } from "./suraggel-heritage.js";
import {
  applyOriginAttributeBonus,
  getOriginDynamicBonuses,
  getOriginConditionalDefense,
  combineOriginEffects,
  getGrantedPowerEffects,
  getOriginEffects,
  mergeOriginEffects,
  validateOriginChoices,
} from "./origin-effects.js";
import {
  collectProficiencies,
  withCommonProficiencies,
} from "./proficiency.js";
import {
  collectOwnedRacePowers,
  getArmorWornItemAdjustment,
  getRacePowerEffects,
  getSpellcastingKeyAttribute,
  validateRacePowerOptions,
} from "./race-powers.js";
import { normalizeCraftSpecialization, toCraftList } from "./craft.js";
import {
  ageAllowsOrigin,
  applyAgeAttributeModifiers,
  getAgeEffects,
  getAgeOriginBenefitCount,
  isAgeSmaller,
  validateAge,
} from "./age.js";

export { normalizeCraftSpecialization };

export function validateCharacterCreation(draft) {
  const errors = [];
  // Criança não recebe origem (idades variadas); raças como o golem também não.
  const allowsOrigin = (raceId) =>
    raceAllowsOrigin(raceId) && ageAllowsOrigin(draft.ageBracket);
  const raceSelectionsForStats = isAgeSmaller(draft.ageBracket)
    ? { ...draft.raceSelections, ageSmaller: true }
    : draft.raceSelections || {};
  const characterClass = classes[draft.classId];
  const race = races[draft.raceId];
  const origin = origins.find(({ id }) => id === draft.originId);
  const deity = draft.deityId ? deities[draft.deityId] : null;

  if (!draft.name?.trim()) {
    errors.push("Informe o nome do personagem.");
  }

  const imageCheck = validateImageUrl(draft.imageUrl);
  if (!imageCheck.valid) {
    errors.push(imageCheck.error);
  }

  if (!race) {
    errors.push("Escolha uma raça válida.");
  }

  if (!characterClass) {
    errors.push("Escolha uma classe válida.");
  }

  if (
    !draft.originId &&
    race?.choices?.origin?.allowed !== false &&
    ageAllowsOrigin(draft.ageBracket)
  ) {
    errors.push("Escolha uma origem.");
  }

  if (draft.originId && !origin) {
    errors.push("Escolha uma origem válida.");
  }

  let pointBuy = null;
  let baseAttributes = draft.baseAttributes || {};
  let attributeSelectionValid = false;

  if ((draft.attributeMethod || "point-buy") === "roll") {
    const hasGeneratedResults = Array.isArray(draft.rolledAttributeResults);
    const hasResults = hasGeneratedResults
      ? draft.rolledAttributeResults.length > 0
      : true;

    if (hasResults) {
      const assignments = draft.rolledAttributeAssignments || {};
      const resultById = new Map(
        (draft.rolledAttributeResults || []).map((result) => [
          result.id,
          result,
        ]),
      );
      const assignedIds = ATTRIBUTE_IDS.map(
        (attribute) => assignments[attribute],
      );
      const selectedResults = ATTRIBUTE_IDS.map((attribute) =>
        resultById.get(assignments[attribute]),
      );
      const allAssigned = selectedResults.every(Boolean);
      const uniqueAssignments = new Set(assignedIds.filter(Boolean)).size;

      if (hasGeneratedResults && !allAssigned) {
        errors.push("Distribua os seis resultados rolados entre os atributos.");
      } else if (
        hasGeneratedResults &&
        uniqueAssignments !== ATTRIBUTE_IDS.length
      ) {
        errors.push(
          "Cada resultado rolado deve ser atribuído a um único atributo.",
        );
      } else {
        const convertedAttributes = {};

        for (const attribute of ATTRIBUTE_IDS) {
          try {
            const result = hasGeneratedResults
              ? resultById.get(assignments[attribute])
              : null;
            const roll = hasGeneratedResults
              ? result?.roll
              : Number(draft.attributeRolls?.[attribute]);

            convertedAttributes[attribute] = convertRollToAttribute(roll);
          } catch (error) {
            errors.push(`${ATTRIBUTE_LABELS[attribute]}: ${error.message}`);
          }
        }

        if (Object.keys(convertedAttributes).length === ATTRIBUTE_IDS.length) {
          const rolledValidation =
            validateRolledAttributes(convertedAttributes);
          errors.push(...rolledValidation.errors);
          attributeSelectionValid = rolledValidation.valid;
          baseAttributes = convertedAttributes;
        }
      }
    }
  } else if (draft.attributeMethod === "khalmyr") {
    const khalmyr = validateKhalmyrAttributes(baseAttributes);
    errors.push(...khalmyr.errors);
    attributeSelectionValid = khalmyr.valid;
  } else if (draft.attributeMethod === "free") {
    const invalid = ATTRIBUTE_IDS.filter((attribute) => {
      const value = baseAttributes[attribute];
      return (
        !Number.isInteger(value) ||
        value < FREE_ATTRIBUTE_MIN ||
        value > FREE_ATTRIBUTE_MAX
      );
    });

    if (invalid.length > 0) {
      errors.push(
        `Atributo livre inválido (${invalid
          .map((attribute) => ATTRIBUTE_LABELS[attribute])
          .join(
            ", ",
          )}): use inteiros entre ${FREE_ATTRIBUTE_MIN} e ${FREE_ATTRIBUTE_MAX}.`,
      );
    } else {
      attributeSelectionValid = true;
    }
  } else {
    pointBuy = validatePointBuy(baseAttributes);
    errors.push(...pointBuy.errors);
    attributeSelectionValid = pointBuy.valid;
  }

  let attributes = null;
  if (race && attributeSelectionValid) {
    try {
      attributes = applyRaceModifiers(baseAttributes, draft.raceId, {
        ...draft.raceSelections,
        flexibleAttributes: draft.flexibleAttributes || [],
        openRaces: Boolean(draft.openRaces),
        openAttributes: draft.openRaceAttributes || [],
      });

      if (origin && allowsOrigin(draft.raceId)) {
        attributes = applyOriginAttributeBonus(
          attributes,
          draft.originId,
          draft.originSpecialSelections,
        );
      }

      attributes = applyAgeAttributeModifiers(attributes, draft.ageBracket);
    } catch (error) {
      errors.push(error.message);
    }
  }

  let raceChoiceResult = { valid: true, errors: [] };
  if (race) {
    raceChoiceResult = resolveRaceChoices({
      raceId: draft.raceId,
      selections: draft.raceSelections || {},
    });
    errors.push(...raceChoiceResult.errors);

    if (draft.raceId === "human") {
      const result = resolveHumanVersatility({
        selectedSkills: draft.versatilitySkills || [],
        selectedGeneralPower: draft.versatilityPower || null,
      });
      errors.push(...result.errors);
    }

    if (draft.raceId === "lefou") {
      const result = resolveLefouDeformity({
        selectedSkills: draft.deformitySkills || [],
        selectedTormentaPower: draft.deformityPower || null,
      });
      errors.push(...result.errors);
    }
  }

  const racialSkills = draft.racialSkills || [];
  const raceMemorySkill =
    draft.raceSelections?.posthumousMemory?.type === "trained-skill"
      ? [draft.raceSelections.posthumousMemory.id]
      : [];
  const raceFixedSkills = race?.traits?.fixedTrainedSkills || [];
  const raceGrantedSkills = [
    ...raceFixedSkills,
    ...racialSkills,
    ...raceMemorySkill,
  ];
  const requiredRacialSkillCount = getRaceBonusSkillCount(
    draft.raceId,
    draft.raceSelections,
  );
  if (racialSkills.length !== requiredRacialSkillCount) {
    if (requiredRacialSkillCount > 0) {
      errors.push(
        `Escolha ${requiredRacialSkillCount} perícia(s) adicional(is) concedida(s) pela raça.`,
      );
    } else if (racialSkills.length > 0) {
      errors.push("Esta raça não concede perícias adicionais livres.");
    }
  }

  if (
    new Set(racialSkills).size !== racialSkills.length ||
    racialSkills.some((skillId) => !Object.hasOwn(skills, skillId))
  ) {
    errors.push("Escolha perícias raciais válidas e diferentes.");
  }

  const allowedRacialSkills = race?.traits?.bonusTrainedSkillOptions;
  if (
    allowedRacialSkills &&
    racialSkills.some((skillId) => !allowedRacialSkills.includes(skillId))
  ) {
    errors.push(
      "Escolha perícias raciais entre as opções permitidas pela raça.",
    );
  }

  let classSkillResult = { valid: true, errors: [], selected: [] };
  if (characterClass && attributes) {
    classSkillResult = resolveClassSkillSelection({
      classId: draft.classId,
      selectedSkills: draft.classSkills || [],
      groupSelections: draft.classSkillGroupSelections || {},
      intelligenceSkills: draft.intelligenceSkills || [],
      intelligence: Math.max(0, attributes.intelligence || 0),
    });
    errors.push(...classSkillResult.errors);
  }

  let originResult = { valid: true, errors: [], selected: null };
  if (origin && allowsOrigin(draft.raceId)) {
    const specialSelections = { ...(draft.originSpecialSelections || {}) };
    const selectedPowers =
      draft.originId === "amnesiac"
        ? ["gradual-memories"]
        : [...(draft.originPowers || [])];

    if (specialSelections.combatPower) {
      selectedPowers.push(specialSelections.combatPower);
    }
    if (specialSelections.tormentaPower) {
      selectedPowers.push(specialSelections.tormentaPower);
    }

    originResult = resolveOriginBenefits({
      originId: draft.originId,
      selectedSkills: draft.originSkills || [],
      selectedPowers,
      specialSelections,
      benefitCount: getAgeOriginBenefitCount(draft.ageBracket),
    });
    errors.push(...originResult.errors);
  }

  const devotionClassId = getDevotionClassId(draft.classId, classes);

  if (
    devotionClassId === null &&
    (draft.deityId ||
      draft.worshipGood ||
      draft.worshipPantheon ||
      draft.worshipArton)
  ) {
    errors.push(
      `${classes[draft.classId].name} não pode ter devoção a divindades nem a formas de culto.`,
    );
  }
  if (devotionClassId === "paladin" && !draft.deityId && !draft.worshipGood) {
    errors.push("O Paladino deve escolher uma divindade ou cultuar o bem.");
  }
  if (
    devotionClassId === "cleric" &&
    !draft.deityId &&
    !draft.worshipPantheon
  ) {
    errors.push("O Clérigo deve escolher uma divindade ou cultuar o Panteão.");
  }
  if (devotionClassId === "friar" && !draft.deityId && !draft.worshipPantheon) {
    errors.push("O Frade deve escolher uma divindade ou cultuar o Panteão.");
  }
  if (devotionClassId === "druid" && !draft.deityId && !draft.worshipArton) {
    errors.push("O Druida deve escolher uma divindade ou cultuar Arton.");
  }
  if (draft.worshipGood && devotionClassId !== "paladin") {
    errors.push("A opção de cultuar o bem é exclusiva do Paladino.");
  }
  if (
    draft.worshipPantheon &&
    !BROAD_DEVOTION_CLASS_IDS.pantheon.includes(devotionClassId)
  ) {
    errors.push(
      "A opção de cultuar o Panteão é exclusiva do Clérigo e do Frade.",
    );
  }
  if (
    draft.worshipPantheon &&
    !["positive", "negative"].includes(draft.pantheonEnergy)
  ) {
    errors.push(
      `Escolha a energia que o ${devotionClassId === "friar" ? "Frade" : "Clérigo"} do Panteão irá canalizar.`,
    );
  }
  if (!draft.worshipPantheon && draft.pantheonEnergy) {
    errors.push(
      "A energia canalizada só pode ser escolhida ao cultuar o Panteão.",
    );
  }
  if (draft.deityId && (draft.worshipGood || draft.worshipPantheon)) {
    errors.push("Escolha uma divindade ou uma forma de culto, não ambos.");
  }
  errors.push(
    ...validateDevotionExtras({
      classIds: [devotionClassId].filter(Boolean),
      deityId: draft.deityId,
      worshipPantheon: draft.worshipPantheon,
      worshipGood: draft.worshipGood,
      worshipArton: draft.worshipArton,
      fundamentalist: draft.fundamentalist,
      fundamentalistDogmaKind: draft.fundamentalistDogmaKind,
      fundamentalistPowerId: draft.fundamentalistPowerId,
    }),
  );

  const selectedSkillEntries = [
    ...(characterClass?.trainedSkills?.fixed || []).map((id) => ({
      id,
      source: "fixedClassSkills",
    })),
    ...raceFixedSkills.map((id) => ({ id, source: "fixedRaceSkills" })),
    ...(draft.racialSkills || []).map((id) => ({ id, source: "racialSkills" })),
    ...raceMemorySkill.map((id) => ({ id, source: "posthumousMemory" })),
    ...Object.values(draft.classSkillGroupSelections || {})
      .filter(Boolean)
      .map((id) => ({ id, source: "classSkillGroupSelections" })),
    ...(draft.classSkills || []).map((id) => ({ id, source: "classSkills" })),
    ...(draft.intelligenceSkills || []).map((id) => ({
      id,
      source: "intelligenceSkills",
    })),
    ...(draft.originSkills || []).map((id) => ({ id, source: "originSkills" })),
    ...(draft.versatilitySkills || []).map((id) => ({
      id,
      source: "versatilitySkills",
    })),
    ...(draft.originId === "amnesiac" &&
    draft.originSpecialSelections?.gameMasterSkill
      ? [
          {
            id: draft.originSpecialSelections.gameMasterSkill,
            source: "gameMasterSkill",
          },
        ]
      : []),
  ];
  const skillSelectionsById = new Map();

  for (const entry of selectedSkillEntries) {
    const current = skillSelectionsById.get(entry.id) || [];
    current.push(entry);
    skillSelectionsById.set(entry.id, current);
  }

  const duplicatedSkills = [...skillSelectionsById.entries()]
    .filter(([skillId, entries]) => skillId !== "craft" && entries.length > 1)
    .map(([skillId]) => skills[skillId]?.name || skillId);

  if (duplicatedSkills.length > 0) {
    errors.push(
      `Perícia(s) selecionada(s) mais de uma vez: ${duplicatedSkills.join(", ")}.`,
    );
  }

  const selectedPowerEntries = [
    ...(draft.originId === "amnesiac"
      ? ["gradual-memories", draft.originSpecialSelections?.gameMasterPower]
      : [
          ...(draft.originPowers || []),
          draft.originSpecialSelections?.combatPower,
          draft.originSpecialSelections?.tormentaPower,
        ]),
    ...(draft.deityPowers || []),
    draft.fundamentalistPowerId,
    draft.versatilityPower,
    draft.deformityPower,
    draft.agePower,
    draft.raceSelections?.generalPower,
    draft.raceSelections?.posthumousMemory?.type === "general-power"
      ? draft.raceSelections.posthumousMemory.id
      : "",
  ].filter(Boolean);
  const selectedPowerCounts = new Map();

  for (const powerId of selectedPowerEntries) {
    selectedPowerCounts.set(
      powerId,
      (selectedPowerCounts.get(powerId) || 0) + 1,
    );
  }

  const duplicatedPowers = [...selectedPowerCounts.entries()]
    .filter(
      ([powerId, count]) =>
        count > 1 &&
        !(
          generalPowers[powerId]?.repeatable ||
          tormentaPowers[powerId]?.repeatable ||
          grantedPowers[powerId]?.repeatable
        ),
    )
    .map(
      ([powerId]) =>
        generalPowers[powerId]?.name ||
        tormentaPowers[powerId]?.name ||
        grantedPowers[powerId]?.name ||
        powerId,
    );

  if (duplicatedPowers.length > 0) {
    errors.push(
      `Poder(es) selecionado(s) mais de uma vez: ${duplicatedPowers.join(", ")}.`,
    );
  }

  errors.push(
    ...validateAge(
      {
        ageBracket: draft.ageBracket,
        ageComplications: draft.ageComplications || [],
        agePower: draft.agePower || "",
      },
      {
        isPowerEligible: (power) =>
          evaluateRequirements(power.requirements, {
            attributes,
            trainedSkills: selectedSkillEntries.map(({ id }) => id),
            powers: selectedPowerEntries.filter((id) => id !== power.id),
            raceId: draft.raceId,
            raceChoices: draft.raceSelections,
            classLevels: { [draft.classId]: 1 },
            proficiencies: withCommonProficiencies(
              characterClass?.proficiencies,
            ),
          }).eligible,
      },
    ),
  );

  if (origin?.regional && allowsOrigin(draft.raceId)) {
    errors.push(
      ...validateOriginChoices(draft.originId, draft.originSpecialSelections, {
        classId: draft.classId,
        trainedElsewhere: selectedSkillEntries
          .filter(({ source }) => source !== "originSkills")
          .map(({ id }) => id),
        character: {
          attributes,
          trainedSkills: selectedSkillEntries.map(({ id }) => id),
          powers: selectedPowerEntries,
          raceId: draft.raceId,
          raceChoices: draft.raceSelections,
          classLevels: { [draft.classId]: 1 },
          classIds: [devotionClassId].filter(Boolean),
          proficiencies: withCommonProficiencies(characterClass?.proficiencies),
        },
        isGeneralPowerEligible: (power) =>
          evaluateRequirements(power.requirements, {
            attributes,
            trainedSkills: selectedSkillEntries.map(({ id }) => id),
            powers: selectedPowerEntries.filter((id) => id !== power.id),
            raceId: draft.raceId,
            raceChoices: draft.raceSelections,
            classLevels: { [draft.classId]: 1 },
            proficiencies: withCommonProficiencies(
              characterClass?.proficiencies,
            ),
          }).eligible,
      }),
    );
  }

  const craftSelections = skillSelectionsById.get("craft") || [];
  if (craftSelections.length > 0) {
    const occurrenceBySource = new Map();
    const specializations = craftSelections.map(({ source }) => {
      const index = occurrenceBySource.get(source) || 0;

      occurrenceBySource.set(source, index + 1);

      return source === "originSkills" && origin?.specializations?.length
        ? draft.originSpecialSelections?.craftSpecialization?.trim()
        : toCraftList(draft.skillSpecializations?.[source])[index]?.trim();
    });

    const normalizedSpecializations = specializations.map((specialization) =>
      specialization ? normalizeCraftSpecialization(specialization) : "",
    );

    if (
      specializations.some((specialization) => !specialization) ||
      new Set(normalizedSpecializations).size !== specializations.length
    ) {
      errors.push(
        "Cada treinamento em Ofício deve ter uma especialização informada e diferente das demais.",
      );
    }
  }

  if (draft.deityId) {
    if (!deity) {
      errors.push("Escolha uma divindade válida.");
    } else {
      const eligibility = canChooseDeity({
        deityId: draft.deityId,
        raceId: draft.raceId,
        lineage: draft.raceSelections?.lineage,
        classIds: [devotionClassId].filter(Boolean),
        gender: draft.gender,
        specialDevoteeGroup: draft.specialDevoteeGroup,
        lenaClericHasGivenBirth: draft.lenaClericHasGivenBirth,
        openDevotions: Boolean(draft.openDevotions),
      });

      if (!eligibility.eligible) {
        errors.push(eligibility.reason);
      }

      const requiredGrantedPowers = getRequiredGrantedPowerCount({
        deity,
        hasTwoPowers: ["paladin", "cleric", "druid", "friar"].includes(
          devotionClassId,
        ),
        fundamentalist: draft.fundamentalist,
      });
      const selectedGrantedPowers = draft.deityPowers || [];

      if (selectedGrantedPowers.length !== requiredGrantedPowers) {
        errors.push(
          `Escolha ${requiredGrantedPowers} poder(es) concedido(s) pela divindade.`,
        );
      }

      if (
        selectedGrantedPowers.some(
          (powerId) => !deity.grantedPowers.includes(powerId),
        )
      ) {
        errors.push("Escolha poderes concedidos pela divindade selecionada.");
      }

      if (
        new Set(selectedGrantedPowers).size !== selectedGrantedPowers.length
      ) {
        errors.push("Os poderes concedidos escolhidos devem ser diferentes.");
      }
    }
  } else if ((draft.deityPowers || []).length > 0) {
    errors.push(
      "Escolha uma divindade antes de selecionar poderes concedidos.",
    );
  }

  let derivedStats = null;
  let equipmentLoad = null;
  let skillScores = {};
  let skillAttributes = {};
  if (characterClass && race && attributes) {
    try {
      const originTrainedSkills = [
        ...(classSkillResult.selected || []),
        ...(originResult.selected?.skills || []),
        ...raceGrantedSkills,
        ...(draft.versatilitySkills || []),
      ];
      const originEffects = combineOriginEffects(
        combineOriginEffects(
          combineOriginEffects(
            getOriginEffects(
              origin && allowsOrigin(draft.raceId) ? draft.originId : null,
              draft.originSpecialSelections,
              { trainedSkills: originTrainedSkills, raceId: draft.raceId },
            ),
            getGrantedPowerEffects(
              draft.deityId ? draft.deityPowers || [] : [],
              { level: 1, attributes },
            ),
          ),
          getSuraggelHeritageEffects(draft.raceId, draft.raceSelections, {
            level: 1,
          }),
        ),
        getAgeEffects(draft, { level: 1 }),
      );
      const raceEffects = mergeOriginEffects(
        getRacePowerEffects(
          collectOwnedRacePowers(draft.raceId, draft.raceSelections),
        ),
        originEffects,
      );

      const keyAttribute = getSpellcastingKeyAttribute(
        { [draft.classId]: 1 },
        draft.classChoices || {},
      );

      const proficiencies = collectProficiencies({
        base: [
          ...(characterClass?.proficiencies || []),
          ...originEffects.proficiencies,
        ],
        raceId: draft.raceId,
        raceChoices: draft.raceSelections,
        originEffects,
        deityId: draft.deityId || null,
        broadDevotion: getBroadDevotion(draft),
      });

      equipmentLoad = calculateEquipmentLoad({
        proficiencies,
        attributes,
        equipment: draft.equipment,
        generalPowerIds: selectedPowerEntries,
        classIds: [devotionClassId].filter(Boolean),
        hasDeity: Boolean(draft.deityId),
        deityId: draft.deityId || null,
        loadAttribute: raceEffects.loadAttribute || "strength",
        extraCapacity: raceEffects.loadCapacityBonus || 0,
        extraWornItems:
          raceEffects.extraWornItem +
          getArmorWornItemAdjustment(
            draft.raceId,
            draft.raceSelections,
            draft.equipment,
          ),
      });
      errors.push(...equipmentLoad.errors);
      // Bônus de atributo de itens litúrgicos (só para devotos do deus do item).
      attributes = { ...attributes };
      for (const [attributeId, amount] of Object.entries(
        equipmentLoad.itemAttributeBonuses,
      )) {
        attributes[attributeId] = (attributes[attributeId] || 0) + amount;
      }
      const originDynamic = getOriginDynamicBonuses(originEffects, {
        attributes,
        level: 1,
        wearingHeavyArmor: equipmentLoad.wearingHeavyArmor,
      });
      derivedStats = calculateMulticlassStats({
        attributes,
        classLevels: { [draft.classId]: 1 },
        classChoices: { [draft.classId]: draft.classChoices },
        raceId: draft.raceId,
        raceChoices: raceSelectionsForStats,
        fanatic: selectedPowerEntries.includes("fanatico"),
        additionalMovement:
          (selectedPowerEntries.includes("atletico") ? 3 : 0) +
          raceEffects.originMovement,
        generalPowerIds: selectedPowerEntries,
        armorDefense: equipmentLoad.armorDefense,
        shieldDefense: equipmentLoad.shieldDefense,
        wearingArmor: equipmentLoad.wearingArmor,
        wearingHeavyArmor: equipmentLoad.wearingHeavyArmor,
        armorIgnoresMovementPenalty: equipmentLoad.armorIgnoresMovementPenalty,
        overloaded: equipmentLoad.overloaded,
        armorSavingThrowBonuses: equipmentLoad.armorSavingThrowBonuses,
        maxDexterityInHeavyArmor: equipmentLoad.maxDexterityInHeavyArmor,
        additionalMana:
          equipmentLoad.equipmentManaBonus +
          raceEffects.additionalMana +
          originDynamic.additionalMana +
          getBroadDevotionMana(getBroadDevotion(draft), 1) +
          getMinorDeityMana(
            deity,
            1,
            ["paladin", "cleric", "druid", "friar"].includes(devotionClassId),
          ),
        otherDefense:
          raceEffects.defenseBonus +
          equipmentLoad.itemDefenseBonus +
          getOriginConditionalDefense(originEffects, {
            equipment: draft.equipment,
            classProficiencies: characterClass?.proficiencies || [],
          }),
        additionalFlight: raceEffects.flight,
        additionalHitPoints:
          (raceEffects.hitPointsFromKeyAttribute
            ? attributes[keyAttribute] || 0
            : 0) + originDynamic.additionalHitPoints,
      });

      const trainedSkills = new Set([
        ...(classSkillResult.selected || []),
        ...(originResult.selected?.skills || []),
        ...raceGrantedSkills,
        ...(draft.versatilitySkills || []),
      ]);

      for (const { id, options } of collectOwnedRacePowers(
        draft.raceId,
        draft.raceSelections,
      )) {
        if (options?.skillId && !trainedSkills.has(options.skillId)) {
          errors.push(
            `Escolha uma perícia em que o personagem seja treinado para ${racePowers[id].name}.`,
          );
        }

        if (options?.powerRef) {
          const borrowedError = validateRacePowerOptions(
            racePowers[id],
            options,
            {
              classIds: [devotionClassId].filter(Boolean),
              characterLevel: 1,
              character: {
                attributes,
                trainedSkills: [...trainedSkills],
                classLevels: { [draft.classId]: 1 },
                powers: selectedPowerEntries,
                classPowerIds: [],
                proficiencies: [],
              },
            },
          );

          if (borrowedError) {
            errors.push(borrowedError);
          }
        }
      }

      // A Deformidade do Lefou é um bônus de +2, não um treinamento: perícias
      // que exigem treinamento só recebem o bônus se o personagem já as tem.
      if (draft.raceId === "lefou") {
        (draft.deformitySkills || []).forEach((skillId) => {
          if (skills[skillId]?.trainedOnly && !trainedSkills.has(skillId)) {
            errors.push(
              `A perícia ${skills[skillId].name} exige treinamento para receber o bônus da Deformidade.`,
            );
          }
        });
      }

      if (draft.classId === "rogue") {
        const specialistSkillIds =
          draft.classFeatureChoices?.specialistSkillIds || [];
        const requiredSpecialistSkills = Math.max(
          1,
          attributes.intelligence || 0,
        );
        if (specialistSkillIds.length !== requiredSpecialistSkills) {
          errors.push(
            `Especialista exige escolher exatamente ${requiredSpecialistSkills} perícia(s) treinada(s).`,
          );
        }
        if (new Set(specialistSkillIds).size !== specialistSkillIds.length) {
          errors.push("As perícias de Especialista devem ser diferentes.");
        }
        if (specialistSkillIds.some((skillId) => !trainedSkills.has(skillId))) {
          errors.push(
            "Especialista só pode escolher perícias nas quais o personagem seja treinado.",
          );
        }
      }

      if (draft.classId === "trainer") {
        const build = collectTrainerBuild([
          {
            classId: "trainer",
            featureChoices: draft.classFeatureChoices || {},
          },
        ]);
        errors.push(...build.errors);
      }

      if (draft.classId === "inventor") {
        const prototype = draft.classFeatureChoices?.prototype || {};
        if (!["superior-item", "alchemical-items"].includes(prototype.type)) {
          errors.push("Escolha o tipo de Protótipo do Inventor.");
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
      }

      const skillAttributeOverrides = {
        ...raceEffects.originSkillAttributes,
        ...(selectedPowerEntries.includes("acrobatico")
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
            raceId: draft.raceId,
            raceChoices: raceSelectionsForStats,
            skillAttributeOverrides,
          }),
        ]),
      );
      skillScores = Object.fromEntries(
        Object.keys(skills).map((skillId) => {
          const trained = trainedSkills.has(skillId);
          return [
            skillId,
            skills[skillId].trainedOnly &&
            !trained &&
            !raceEffects.untrainedSkills.includes(skillId)
              ? null
              : calculateSkillBonus({
                  skillId,
                  attributes,
                  level: 1,
                  trained,
                  canUseUntrained:
                    raceEffects.untrainedSkills.includes(skillId),
                  armorPenalty: equipmentLoad.armorPenalty,
                  nonProficiencyPenalty:
                    equipmentLoad.nonProficientArmorPenalty,
                  wearingArmor: equipmentLoad.wearingArmor,
                  otherBonus:
                    (equipmentLoad.armorSavingThrowBonuses?.[skillId] || 0) +
                    (equipmentLoad.itemSkillBonuses?.[skillId] || 0) +
                    (equipmentLoad.skillPenalties?.[skillId] || 0) +
                    (raceEffects.skillBonuses[skillId] || 0) +
                    (draft.raceId === "lefou" &&
                    (draft.deformitySkills || []).includes(skillId)
                      ? 2
                      : 0) +
                    (selectedPowerEntries.includes("vitalidade") &&
                    skillId === "fortitude"
                      ? 2
                      : 0) +
                    (selectedPowerEntries.includes("esquiva") &&
                    skillId === "reflexes"
                      ? 2
                      : 0) +
                    (selectedPowerEntries.includes("vontade-de-ferro") &&
                    skillId === "will"
                      ? 2
                      : 0) +
                    (selectedPowerEntries.includes("sentidos-agucados") &&
                    skillId === "perception"
                      ? 2
                      : 0),
                  raceId: draft.raceId,
                  raceChoices: raceSelectionsForStats,
                  skillAttributeOverrides,
                }),
          ];
        }),
      );
    } catch (error) {
      errors.push(error.message);
    }
  }

  const skillBonusChoice = race?.traits?.skillBonusChoices?.craft;
  const selectedSkillSpecialization = skillBonusChoice
    ? draft.raceSelections?.[skillBonusChoice.selectionKey]
    : null;
  const racialSkillSpecializationBonus =
    typeof selectedSkillSpecialization === "string" &&
    selectedSkillSpecialization.trim()
      ? {
          skillId: "craft",
          specialization: normalizeCraftSpecialization(
            selectedSkillSpecialization,
          ),
          bonus: skillBonusChoice.bonus,
        }
      : null;

  return {
    valid: errors.length === 0,
    errors: [...new Set(errors)],
    pointBuy,
    attributeMethod: draft.attributeMethod || "point-buy",
    baseAttributes,
    attributes,
    derivedStats,
    equipmentLoad,
    skillScores,
    skillAttributes,
    racialSkillSpecializationBonus,
    trainedSkills: [
      ...(classSkillResult.selected || []),
      ...raceGrantedSkills,
      ...(draft.versatilitySkills || []),
      ...(originResult.selected?.skills || []),
    ],
    originBenefits: originResult.selected,
    raceChoices: raceChoiceResult,
  };
}
