import {
  applyRaceModifiers,
  calculateDerivedStats,
  calculateSkillBonus,
  canChooseDeity,
  resolveClassSkillSelection,
  resolveHumanVersatility,
  resolveLefouDeformity,
  resolveOriginBenefits,
  resolveRaceChoices,
  validatePointBuy,
} from "./rules-engine/index.js";
import { classes } from "./rules-engine/data/classes.js";
import { deities } from "./rules-engine/data/deities.js";
import { origins } from "./rules-engine/data/origins.js";
import { races } from "./rules-engine/data/races.js";
import { skills } from "./rules-engine/data/skills.js";

export const ATTRIBUTE_IDS = Object.freeze([
  "strength",
  "dexterity",
  "constitution",
  "intelligence",
  "wisdom",
  "charisma",
]);

export const ATTRIBUTE_LABELS = Object.freeze({
  strength: "Força",
  dexterity: "Destreza",
  constitution: "Constituição",
  intelligence: "Inteligência",
  wisdom: "Sabedoria",
  charisma: "Carisma",
});

export const ATTRIBUTE_COSTS = Object.freeze({
  "-1": -1,
  0: 0,
  1: 1,
  2: 2,
  3: 4,
  4: 7,
});

export function validateCharacterCreation(draft) {
  const errors = [];
  const characterClass = classes[draft.classId];
  const race = races[draft.raceId];
  const origin = origins.find(({ id }) => id === draft.originId);
  const deity = draft.deityId ? deities[draft.deityId] : null;

  if (!draft.name?.trim()) {
    errors.push("Informe o nome do personagem.");
  }

  if (!race) {
    errors.push("Escolha uma raça válida.");
  }

  if (!characterClass) {
    errors.push("Escolha uma classe válida.");
  }

  if (!draft.originId && race?.choices?.origin?.allowed !== false) {
    errors.push("Escolha uma origem.");
  }

  if (draft.originId && !origin) {
    errors.push("Escolha uma origem válida.");
  }

  const pointBuy = validatePointBuy(draft.baseAttributes || {});
  errors.push(...pointBuy.errors);

  let attributes = null;
  if (race && pointBuy.valid) {
    try {
      attributes = applyRaceModifiers(draft.baseAttributes, draft.raceId, {
        ...draft.raceSelections,
        flexibleAttributes: draft.flexibleAttributes || [],
      });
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
  const requiredRacialSkillCount = race?.traits?.bonusTrainedSkillCount || 0;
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

  let classSkillResult = { valid: true, errors: [], selected: [] };
  if (characterClass && attributes) {
    classSkillResult = resolveClassSkillSelection({
      classId: draft.classId,
      selectedSkills: draft.classSkills || [],
      intelligenceSkills: draft.intelligenceSkills || [],
      intelligence: Math.max(0, attributes.intelligence || 0),
    });
    errors.push(...classSkillResult.errors);
  }

  let originResult = { valid: true, errors: [], selected: null };
  if (origin && draft.raceId !== "golem") {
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
    });
    errors.push(...originResult.errors);
  }

  if (draft.classId === "paladin" && !draft.deityId && !draft.worshipGood) {
    errors.push("O Paladino deve escolher uma divindade ou cultuar o bem.");
  }

  const alreadyTrainedSkills = new Set([
    ...(classSkillResult.selected || []),
    ...(originResult.selected?.skills || []),
    ...(draft.versatilitySkills || []),
    ...(draft.deformitySkills || []),
    ...(draft.raceSelections?.posthumousMemory?.type === "trained-skill"
      ? [draft.raceSelections.posthumousMemory.id]
      : []),
  ]);
  if (racialSkills.some((skillId) => alreadyTrainedSkills.has(skillId))) {
    errors.push("Uma perícia adicional da raça já foi escolhida por outra habilidade.");
  }

  if (draft.deityId) {
    if (!deity) {
      errors.push("Escolha uma divindade válida.");
    } else {
      const eligibility = canChooseDeity({
        deityId: draft.deityId,
        raceId: draft.raceId,
        lineage: draft.raceSelections?.lineage,
        classIds: [draft.classId],
        gender: draft.gender,
      });

      if (!eligibility.eligible) {
        errors.push(eligibility.reason);
      }

      const requiredGrantedPowers = draft.classId === "paladin" ? 2 : 1;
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

      if (new Set(selectedGrantedPowers).size !== selectedGrantedPowers.length) {
        errors.push("Os poderes concedidos escolhidos devem ser diferentes.");
      }
    }
  } else if ((draft.deityPowers || []).length > 0) {
    errors.push("Escolha uma divindade antes de selecionar poderes concedidos.");
  }

  let derivedStats = null;
  let skillScores = {};
  if (characterClass && race && attributes) {
    try {
      derivedStats = calculateDerivedStats({
        attributes,
        classId: draft.classId,
        level: 1,
        classChoices: draft.classChoices || {},
        raceId: draft.raceId,
      });

      const raceMemorySkill =
        draft.raceSelections?.posthumousMemory?.type === "trained-skill"
          ? [draft.raceSelections.posthumousMemory.id]
          : [];
      const trainedSkills = new Set([
        ...(classSkillResult.selected || []),
        ...(originResult.selected?.skills || []),
        ...(draft.racialSkills || []),
        ...raceMemorySkill,
        ...(draft.versatilitySkills || []),
        ...(draft.deformitySkills || []),
      ]);

      skillScores = Object.fromEntries(
        Object.keys(skills).map((skillId) => {
          const trained = trainedSkills.has(skillId);
          return [
            skillId,
            skills[skillId].trainedOnly && !trained
              ? null
              : calculateSkillBonus({
                  skillId,
                  attributes,
                  level: 1,
                  trained,
                  raceId: draft.raceId,
                  raceChoices: draft.raceSelections || {},
                }),
          ];
        }),
      );
    } catch (error) {
      errors.push(error.message);
    }
  }

  return {
    valid: errors.length === 0,
    errors: [...new Set(errors)],
    pointBuy,
    attributes,
    derivedStats,
    skillScores,
    trainedSkills: [
      ...(classSkillResult.selected || []),
      ...(draft.racialSkills || []),
      ...(draft.raceSelections?.posthumousMemory?.type === "trained-skill"
        ? [draft.raceSelections.posthumousMemory.id]
        : []),
      ...(draft.versatilitySkills || []),
      ...(draft.deformitySkills || []),
      ...(originResult.selected?.skills || []),
    ],
    originBenefits: originResult.selected,
    raceChoices: raceChoiceResult,
  };
}
