import type {
  CharacterDraft,
  DraftEquipment,
  OriginSelections,
  RolledAttribute,
} from "./creation-draft.ts";
import type { EquipmentLoad } from "./equipment.ts";
import type {
  AttributeId,
  AttributeModifiers,
  Attributes,
} from "@/features/character-sheet/lib/rules/data/attributes.ts";
import { collectTrainerBuild } from "./trainer.ts";
import { validateImageUrl } from "./character-image.ts";
import {
  ATTRIBUTE_IDS,
  ATTRIBUTE_LABELS,
  FREE_ATTRIBUTE_MAX,
  FREE_ATTRIBUTE_MIN,
} from "./constants.ts";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";
import { getDevotionClassId } from "@/features/character-sheet/lib/rules/data/class-variants.ts";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.ts";
import { generalPowers } from "@/features/character-sheet/lib/rules/data/general-powers.ts";
import { grantedPowers } from "@/features/character-sheet/lib/rules/data/granted-powers.ts";
import {
  BROAD_DEVOTION_CLASS_IDS,
  getBroadDevotion,
  getBroadDevotionMana,
  getMinorDeityMana,
  getRequiredGrantedPowerCount,
  hasTwoGrantedPowers,
  validateDevotionExtras,
} from "./devotion.ts";
import { origins } from "@/features/character-sheet/lib/rules/data/origins.ts";
import { racePowers } from "@/features/character-sheet/lib/rules/data/race-powers.ts";
import { races } from "@/features/character-sheet/lib/rules/data/races.ts";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.ts";
import { tormentaPowers } from "@/features/character-sheet/lib/rules/data/tormenta-powers.ts";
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
} from "./index.ts";
import {
  evaluateRequirements,
  getRaceBonusSkillCount,
  raceAllowsOrigin,
} from "./choices.ts";
import { createIssues } from "./issues.ts";
import { getSuraggelHeritageEffects } from "./suraggel-heritage.ts";
import {
  applyOriginAttributeBonus,
  getOriginDynamicBonuses,
  getOriginConditionalDefense,
  combineOriginEffects,
  getGrantedPowerEffects,
  getOriginEffects,
  mergeOriginEffects,
  validateOriginChoices,
} from "./origin-effects.ts";
import {
  collectProficiencies,
  withCommonProficiencies,
} from "./proficiency.ts";
import {
  collectOwnedRacePowers,
  getArmorWornItemAdjustment,
  getRacePowerEffects,
  getSpellcastingKeyAttribute,
  validateRacePowerOptions,
} from "./race-powers.ts";
import { normalizeCraftSpecialization, toCraftList } from "./craft.ts";
import {
  ageAllowsOrigin,
  applyAgeAttributeModifiers,
  getAgeEffects,
  getAgeOriginBenefitCount,
  isAgeSmaller,
  validateAge,
} from "./age.ts";

export { normalizeCraftSpecialization };

// Só a raça e a classe são obrigatórias: campo ausente vale como não escolhido.
export type CreationDraftInput = Partial<
  Omit<
    CharacterDraft,
    | "rolledAttributeResults"
    | "rolledAttributeAssignments"
    | "attributeRolls"
    | "equipment"
  >
> &
  Pick<CharacterDraft, "raceId" | "classId"> & {
    rolledAttributeResults?: Pick<RolledAttribute, "id" | "roll">[];
    rolledAttributeAssignments?: Partial<Record<AttributeId, string>>;
    attributeRolls?: AttributeModifiers;
    equipment?: Partial<DraftEquipment>;
  };

// `classIds` são todas as classes da ficha: a devoção vale para todas, como na
// evolução. Sem ele, só a classe inicial.
export function validateCharacterCreation(
  draft: CreationDraftInput,
  classIds: string[] = [draft.classId],
) {
  const { issues, report, getErrors } = createIssues();
  // Criança não recebe origem (idades variadas); raças como o golem também não.
  const allowsOrigin = (raceId: string) =>
    raceAllowsOrigin(raceId) && ageAllowsOrigin(draft.ageBracket);
  const raceSelectionsForStats = isAgeSmaller(draft.ageBracket)
    ? { ...draft.raceSelections, ageSmaller: true }
    : draft.raceSelections || {};
  const characterClass = classes[draft.classId];
  const race = races[draft.raceId];
  const origin = origins.find(({ id }) => id === draft.originId);
  const deity = draft.deityId ? deities[draft.deityId] : null;

  if (!draft.name?.trim()) {
    report("name", "Informe o nome do personagem.");
  }

  const imageCheck = validateImageUrl(draft.imageUrl);
  if (!imageCheck.valid) {
    report("image", imageCheck.error);
  }

  if (!race) {
    report("race", "Escolha uma raça válida.");
  }

  if (!characterClass) {
    report("class", "Escolha uma classe válida.");
  }

  if (
    !draft.originId &&
    race?.choices?.origin?.allowed !== false &&
    ageAllowsOrigin(draft.ageBracket)
  ) {
    report("origin", "Escolha uma origem.");
  }

  if (draft.originId && !origin) {
    report("origin", "Escolha uma origem válida.");
  }

  let pointBuy: ReturnType<typeof validatePointBuy> | null = null;
  let baseAttributes: AttributeModifiers = draft.baseAttributes || {};
  let attributeSelectionValid = false;

  if ((draft.attributeMethod || "point-buy") === "roll") {
    const hasGeneratedResults = Array.isArray(draft.rolledAttributeResults);
    const hasResults = hasGeneratedResults
      ? draft.rolledAttributeResults!.length > 0
      : true;

    if (hasResults) {
      const assignments: Partial<Record<AttributeId, string>> =
        draft.rolledAttributeAssignments || {};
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
        resultById.get(assignments[attribute]!),
      );
      const allAssigned = selectedResults.every(Boolean);
      const uniqueAssignments = new Set(assignedIds.filter(Boolean)).size;

      if (hasGeneratedResults && !allAssigned) {
        report(
          "attributes",
          "Distribua os seis resultados rolados entre os atributos.",
        );
      } else if (
        hasGeneratedResults &&
        uniqueAssignments !== ATTRIBUTE_IDS.length
      ) {
        report(
          "attributes",
          "Cada resultado rolado deve ser atribuído a um único atributo.",
        );
      } else {
        const convertedAttributes: AttributeModifiers = {};

        for (const attribute of ATTRIBUTE_IDS) {
          try {
            const result = hasGeneratedResults
              ? resultById.get(assignments[attribute]!)
              : null;
            const roll = hasGeneratedResults
              ? result?.roll
              : Number(draft.attributeRolls?.[attribute]);

            convertedAttributes[attribute] = convertRollToAttribute(roll!);
          } catch (error) {
            report(
              "attributes",
              `${ATTRIBUTE_LABELS[attribute]}: ${(error as Error).message}`,
            );
          }
        }

        if (Object.keys(convertedAttributes).length === ATTRIBUTE_IDS.length) {
          const rolledValidation =
            validateRolledAttributes(convertedAttributes);
          report("attributes", ...rolledValidation.errors);
          attributeSelectionValid = rolledValidation.valid;
          baseAttributes = convertedAttributes;
        }
      }
    }
  } else if (draft.attributeMethod === "khalmyr") {
    const khalmyr = validateKhalmyrAttributes(baseAttributes);
    report("attributes", ...khalmyr.errors);
    attributeSelectionValid = khalmyr.valid;
  } else if (draft.attributeMethod === "free") {
    const invalid = ATTRIBUTE_IDS.filter((attribute) => {
      const value = baseAttributes[attribute];
      return (
        !Number.isInteger(value) ||
        value! < FREE_ATTRIBUTE_MIN ||
        value! > FREE_ATTRIBUTE_MAX
      );
    });

    if (invalid.length > 0) {
      report(
        "attributes",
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
    report("attributes", ...pointBuy.errors);
    attributeSelectionValid = pointBuy.valid;
  }

  let attributes: Attributes | null = null;
  if (race && attributeSelectionValid) {
    try {
      // `attributeSelectionValid` garante os seis atributos.
      attributes = applyRaceModifiers(
        baseAttributes as Attributes,
        draft.raceId,
        {
          ...draft.raceSelections,
          flexibleAttributes: draft.flexibleAttributes || [],
          openRaces: Boolean(draft.openRaces),
          openAttributes: draft.openRaceAttributes || [],
        },
      );

      if (origin && allowsOrigin(draft.raceId)) {
        attributes = applyOriginAttributeBonus(
          attributes,
          draft.originId!,
          draft.originSpecialSelections,
        );
      }

      attributes = applyAgeAttributeModifiers(attributes, draft.ageBracket);
    } catch (error) {
      report("raceAttributes", (error as Error).message);
    }
  }

  let raceChoiceResult: Pick<
    ReturnType<typeof resolveRaceChoices>,
    "valid" | "errors" | "attributeErrors"
  > = {
    valid: true,
    errors: [],
    attributeErrors: [],
  };
  if (race) {
    raceChoiceResult = resolveRaceChoices({
      raceId: draft.raceId,
      selections: draft.raceSelections || {},
    });
    report(
      draft.raceId === "kliren" ? "vanguardCraft" : "raceChoices",
      ...raceChoiceResult.errors.filter(
        (error) => !raceChoiceResult.attributeErrors.includes(error),
      ),
    );
    report("raceAttributes", ...raceChoiceResult.attributeErrors);

    if (draft.raceId === "human") {
      const result = resolveHumanVersatility({
        selectedSkills: draft.versatilitySkills || [],
        selectedGeneralPower: draft.versatilityPower || null,
      });
      report("versatility", ...result.errors);
    }

    if (draft.raceId === "lefou") {
      const result = resolveLefouDeformity({
        selectedSkills: draft.deformitySkills || [],
        selectedTormentaPower: draft.deformityPower || null,
      });
      report("deformity", ...result.errors);
    }
  }

  const racialSkills = draft.racialSkills || [];
  // Sem `id`, `resolveRaceChoices` já acusou a memória incompleta.
  const raceMemorySkill =
    draft.raceSelections?.posthumousMemory?.type === "trained-skill"
      ? [draft.raceSelections.posthumousMemory.id!]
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
      report(
        "racialSkills",
        `Escolha ${requiredRacialSkillCount} perícia(s) adicional(is) concedida(s) pela raça.`,
      );
    } else if (racialSkills.length > 0) {
      report(
        "racialSkills",
        "Esta raça não concede perícias adicionais livres.",
      );
    }
  }

  if (
    new Set(racialSkills).size !== racialSkills.length ||
    racialSkills.some((skillId) => !Object.hasOwn(skills, skillId))
  ) {
    report("racialSkills", "Escolha perícias raciais válidas e diferentes.");
  }

  const allowedRacialSkills = race?.traits?.bonusTrainedSkillOptions;
  if (
    allowedRacialSkills &&
    racialSkills.some((skillId) => !allowedRacialSkills.includes(skillId))
  ) {
    report(
      "racialSkills",
      "Escolha perícias raciais entre as opções permitidas pela raça.",
    );
  }

  let classSkillResult: Pick<
    ReturnType<typeof resolveClassSkillSelection>,
    "valid" | "issues" | "selected"
  > = { valid: true, issues: [], selected: [] };
  if (characterClass) {
    classSkillResult = resolveClassSkillSelection({
      classId: draft.classId,
      selectedSkills: draft.classSkills || [],
      groupSelections: draft.classSkillGroupSelections || {},
      intelligenceSkills: draft.intelligenceSkills || [],
      intelligence: Math.max(0, attributes?.intelligence || 0),
    });
    issues.push(...classSkillResult.issues);
  }

  let originResult: {
    valid: boolean;
    errors: string[];
    selected?: {
      skills: string[];
      powers: string[];
      specialSelections: OriginSelections;
    } | null;
  } = { valid: true, errors: [], selected: null };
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
      originId: draft.originId!,
      selectedSkills: draft.originSkills || [],
      selectedPowers,
      specialSelections,
      benefitCount: getAgeOriginBenefitCount(draft.ageBracket),
    });
    report("originBenefits", ...originResult.errors);
  }

  const devotionClassId = getDevotionClassId(draft.classId, classes);
  const devotionClassIds = classIds
    .map((classId) => getDevotionClassId(classId, classes))
    .filter(Boolean) as string[];

  if (
    devotionClassId === null &&
    (draft.deityId ||
      draft.worshipGood ||
      draft.worshipPantheon ||
      draft.worshipArton)
  ) {
    report(
      "deity",
      `${classes[draft.classId]!.name} não pode ter devoção a divindades nem a formas de culto.`,
    );
  }
  if (devotionClassId === "paladin" && !draft.deityId && !draft.worshipGood) {
    report("deity", "O Paladino deve escolher uma divindade ou cultuar o bem.");
  }
  if (
    devotionClassId === "cleric" &&
    !draft.deityId &&
    !draft.worshipPantheon
  ) {
    report(
      "deity",
      "O Clérigo deve escolher uma divindade ou cultuar o Panteão.",
    );
  }
  if (devotionClassId === "friar" && !draft.deityId && !draft.worshipPantheon) {
    report(
      "deity",
      "O Frade deve escolher uma divindade ou cultuar o Panteão.",
    );
  }
  if (devotionClassId === "druid" && !draft.deityId && !draft.worshipArton) {
    report("deity", "O Druida deve escolher uma divindade ou cultuar Arton.");
  }
  if (draft.worshipGood && !devotionClassIds.includes("paladin")) {
    report("deity", "A opção de cultuar o bem é exclusiva do Paladino.");
  }
  if (
    draft.worshipPantheon &&
    !BROAD_DEVOTION_CLASS_IDS.pantheon.some((id) =>
      devotionClassIds.includes(id),
    )
  ) {
    report(
      "deity",
      "A opção de cultuar o Panteão é exclusiva do Clérigo e do Frade.",
    );
  }
  if (
    draft.worshipPantheon &&
    !["positive", "negative"].includes(draft.pantheonEnergy!)
  ) {
    report(
      "pantheonEnergy",
      `Escolha a energia que o ${!devotionClassIds.includes("cleric") && devotionClassIds.includes("friar") ? "Frade" : "Clérigo"} do Panteão irá canalizar.`,
    );
  }
  if (!draft.worshipPantheon && draft.pantheonEnergy) {
    report(
      "deity",
      "A energia canalizada só pode ser escolhida ao cultuar o Panteão.",
    );
  }
  if (draft.deityId && (draft.worshipGood || draft.worshipPantheon)) {
    report("deity", "Escolha uma divindade ou uma forma de culto, não ambos.");
  }
  report(
    draft.fundamentalist ? "fundamentalist" : "deity",
    ...validateDevotionExtras({
      classIds: devotionClassIds,
      deityId: draft.deityId,
      worshipPantheon: draft.worshipPantheon,
      worshipGood: draft.worshipGood,
      worshipArton: draft.worshipArton,
      fundamentalist: draft.fundamentalist,
      fundamentalistDogmaKind: draft.fundamentalistDogmaKind,
      fundamentalistPowerId: draft.fundamentalistPowerId,
    }),
  );

  // Na ordem das etapas: entre escolhas repetidas, a pendência fica na última.
  const selectedSkillEntries = [
    { source: "fixedRaceSkills", field: "class", ids: raceFixedSkills },
    {
      source: "fixedClassSkills",
      field: "class",
      ids: characterClass?.trainedSkills?.fixed || [],
    },
    {
      source: "classSkillGroupSelections",
      field: "classSkillGroups",
      ids: Object.values(draft.classSkillGroupSelections || {}),
    },
    {
      source: "originSkills",
      field: "originBenefits",
      ids: draft.originSkills || [],
    },
    {
      source: "gameMasterSkill",
      field: "originBenefits",
      ids:
        draft.originId === "amnesiac"
          ? [draft.originSpecialSelections?.gameMasterSkill]
          : [],
    },
    { source: "racialSkills", field: "racialSkills", ids: racialSkills },
    { source: "posthumousMemory", field: "raceChoices", ids: raceMemorySkill },
    {
      source: "versatilitySkills",
      field: "versatility",
      ids: draft.versatilitySkills || [],
    },
    {
      source: "classSkills",
      field: "classSkills",
      ids: draft.classSkills || [],
    },
    {
      source: "intelligenceSkills",
      field: "intelligenceSkills",
      ids: draft.intelligenceSkills || [],
    },
  ].flatMap(({ source, field, ids }) =>
    (ids.filter(Boolean) as string[]).map((id) => ({ id, source, field })),
  );
  const skillSelectionsById = new Map<string, typeof selectedSkillEntries>();

  for (const entry of selectedSkillEntries) {
    const current = skillSelectionsById.get(entry.id) || [];
    current.push(entry);
    skillSelectionsById.set(entry.id, current);
  }

  for (const [skillId, entries] of skillSelectionsById) {
    if (skillId !== "craft" && entries.length > 1) {
      report(
        entries.at(-1)!.field,
        `Perícia(s) selecionada(s) mais de uma vez: ${skills[skillId]?.name || skillId}.`,
      );
    }
  }

  const powerSelections = [
    { field: "age", ids: [draft.agePower] },
    {
      field: "originBenefits",
      ids:
        draft.originId === "amnesiac"
          ? ["gradual-memories", draft.originSpecialSelections?.gameMasterPower]
          : [
              ...(draft.originPowers || []),
              draft.originSpecialSelections?.combatPower,
              draft.originSpecialSelections?.tormentaPower,
            ],
    },
    { field: "deityPowers", ids: draft.deityPowers || [] },
    { field: "fundamentalist", ids: [draft.fundamentalistPowerId] },
    { field: "versatility", ids: [draft.versatilityPower] },
    { field: "deformity", ids: [draft.deformityPower] },
    {
      field: "raceChoices",
      ids: [
        draft.raceSelections?.generalPower,
        draft.raceSelections?.posthumousMemory?.type === "general-power"
          ? draft.raceSelections.posthumousMemory.id
          : "",
      ],
    },
  ].flatMap(({ field, ids }) =>
    (ids.filter(Boolean) as string[]).map((id) => ({ id, field })),
  );
  const selectedPowerEntries = powerSelections.map(({ id }) => id);

  for (const powerId of new Set(selectedPowerEntries)) {
    const entries = powerSelections.filter(({ id }) => id === powerId);
    const power =
      generalPowers[powerId] ||
      tormentaPowers[powerId] ||
      grantedPowers[powerId];

    if (entries.length > 1 && !power?.repeatable) {
      report(
        entries.at(-1)!.field,
        `Poder(es) selecionado(s) mais de uma vez: ${power?.name || powerId}.`,
      );
    }
  }

  report(
    "age",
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
    report(
      "originBenefits",
      ...validateOriginChoices(draft.originId!, draft.originSpecialSelections, {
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
          classIds: [devotionClassId].filter(Boolean) as string[],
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
    const occurrenceBySource = new Map<string, number>();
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

    // A pendência fica em cada Ofício vazio ou, se há dois iguais, no último.
    craftSelections.forEach(({ source }, index) => {
      const specialization = normalizedSpecializations[index];

      if (
        specialization &&
        !normalizedSpecializations.slice(0, index).includes(specialization)
      ) {
        return;
      }

      report(
        `craft-${source}`,
        "Cada treinamento em Ofício deve ter uma especialização informada e diferente das demais.",
      );
    });
  }

  if (draft.deityId) {
    if (!deity) {
      report("deity", "Escolha uma divindade válida.");
    } else {
      const eligibility = canChooseDeity({
        deityId: draft.deityId,
        raceId: draft.raceId,
        lineage: draft.raceSelections?.lineage,
        classIds: devotionClassIds,
        gender: draft.gender,
        specialDevoteeGroup: draft.specialDevoteeGroup,
        lenaClericHasGivenBirth: draft.lenaClericHasGivenBirth,
        openDevotions: Boolean(draft.openDevotions),
      });

      if (!eligibility.eligible) {
        report("deity", eligibility.reason);
      }

      const requiredGrantedPowers = getRequiredGrantedPowerCount({
        deity,
        hasTwoPowers: hasTwoGrantedPowers(devotionClassIds),
        fundamentalist: draft.fundamentalist,
      });
      const selectedGrantedPowers = draft.deityPowers || [];

      if (selectedGrantedPowers.length !== requiredGrantedPowers) {
        report(
          "deityPowers",
          `Escolha ${requiredGrantedPowers} poder(es) concedido(s) pela divindade.`,
        );
      }

      if (
        selectedGrantedPowers.some(
          (powerId) => !deity.grantedPowers.includes(powerId),
        )
      ) {
        report(
          "deityPowers",
          "Escolha poderes concedidos pela divindade selecionada.",
        );
      }

      if (
        new Set(selectedGrantedPowers).size !== selectedGrantedPowers.length
      ) {
        report(
          "deityPowers",
          "Os poderes concedidos escolhidos devem ser diferentes.",
        );
      }
    }
  } else if ((draft.deityPowers || []).length > 0) {
    report(
      "deity",
      "Escolha uma divindade antes de selecionar poderes concedidos.",
    );
  }

  if (draft.classId === "trainer") {
    const build = collectTrainerBuild([
      {
        classId: "trainer",
        featureChoices: draft.classFeatureChoices || {},
      },
    ]);
    report("companion", ...build.errors);
  }

  if (draft.classId === "inventor") {
    const prototype = draft.classFeatureChoices?.prototype || {};
    if (!["superior-item", "alchemical-items"].includes(prototype.type!)) {
      report("prototypeType", "Escolha o tipo de Protótipo do Inventor.");
    } else if (
      prototype.type === "superior-item" &&
      !prototype.description?.trim()
    ) {
      report("prototypeItem", "Descreva o item superior do Protótipo.");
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
        report(
          "prototypeItems",
          "O Protótipo alquímico exige exatamente 10 itens com nome e preço válidos.",
        );
      } else if (totalCost > 500) {
        report(
          "prototypeItems",
          "Os 10 itens alquímicos do Protótipo não podem ultrapassar T$ 500.",
        );
      }
    }
  }

  let derivedStats: ReturnType<typeof calculateMulticlassStats> | null = null;
  let equipmentLoad: EquipmentLoad | null = null;
  let skillScores: Record<string, number | null> = {};
  let skillAttributes: Record<string, AttributeId> = {};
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
        { [draft.classId]: draft.classChoices },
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
        classIds: [devotionClassId].filter(Boolean) as string[],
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
      issues.push(...equipmentLoad.issues);
      // Bônus de atributo de itens litúrgicos (só para devotos do deus do item).
      attributes = { ...attributes };
      for (const [attributeId, amount] of Object.entries(
        equipmentLoad.itemAttributeBonuses,
      )) {
        attributes[attributeId as AttributeId] =
          (attributes[attributeId as AttributeId] || 0) + amount;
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
          getMinorDeityMana(deity, 1, hasTwoGrantedPowers([devotionClassId])),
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
          report(
            "raceChoices",
            `Escolha uma perícia em que o personagem seja treinado para ${racePowers[id]!.name}.`,
          );
        }

        if (options?.powerRef) {
          const borrowedError = validateRacePowerOptions(
            racePowers[id]!,
            options,
            {
              classIds: [devotionClassId].filter(Boolean) as string[],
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
            report("raceChoices", borrowedError);
          }
        }
      }

      // A Deformidade do Lefou é um bônus de +2, não um treinamento: perícias
      // que exigem treinamento só recebem o bônus se o personagem já as tem.
      if (draft.raceId === "lefou") {
        (draft.deformitySkills || []).forEach((skillId) => {
          if (skills[skillId]?.trainedOnly && !trainedSkills.has(skillId)) {
            report(
              "deformity",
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
          report(
            "specialist",
            `Especialista exige escolher exatamente ${requiredSpecialistSkills} perícia(s) treinada(s).`,
          );
        }
        if (new Set(specialistSkillIds).size !== specialistSkillIds.length) {
          report(
            "specialist",
            "As perícias de Especialista devem ser diferentes.",
          );
        }
        if (specialistSkillIds.some((skillId) => !trainedSkills.has(skillId))) {
          report(
            "specialist",
            "Especialista só pode escolher perícias nas quais o personagem seja treinado.",
          );
        }
      }

      const skillAttributeOverrides: Record<string, AttributeId> = {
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
            skills[skillId]!.trainedOnly &&
            !trained &&
            !raceEffects.untrainedSkills.includes(skillId)
              ? null
              : calculateSkillBonus({
                  skillId,
                  attributes: attributes!,
                  level: 1,
                  trained,
                  canUseUntrained:
                    raceEffects.untrainedSkills.includes(skillId),
                  armorPenalty: equipmentLoad!.armorPenalty,
                  nonProficiencyPenalty:
                    equipmentLoad!.nonProficientArmorPenalty,
                  wearingArmor: equipmentLoad!.wearingArmor,
                  otherBonus:
                    (equipmentLoad!.armorSavingThrowBonuses?.[skillId] || 0) +
                    (equipmentLoad!.itemSkillBonuses?.[skillId] || 0) +
                    (equipmentLoad!.skillPenalties?.[skillId] || 0) +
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
      if (draft.classId === "arcanist" && !draft.classChoices?.magicPath) {
        report("classPath", "Escolha um caminho de arcanista válido.");
      } else {
        report(null, (error as Error).message);
      }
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
          bonus: skillBonusChoice!.bonus,
        }
      : null;

  return {
    valid: issues.length === 0,
    errors: [...new Set(getErrors())],
    issues,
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
    devotionClassIds,
  };
}
