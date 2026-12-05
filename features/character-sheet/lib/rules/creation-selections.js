import { generalPowers } from "@/features/character-sheet/lib/rules/data/general-powers.js";
import { grantedPowers } from "@/features/character-sheet/lib/rules/data/granted-powers.js";
import { tormentaPowers } from "@/features/character-sheet/lib/rules/data/tormenta-powers.js";

export function getSelectedSkillIds(draft, excludedSource, fixedSkills = []) {
  const selections = {
    fixedClassSkills: fixedSkills,
    classSkillGroupSelections: Object.values(
      draft.classSkillGroupSelections || {},
    ).filter(Boolean),
    racialSkills: draft.racialSkills || [],
    classSkills: draft.classSkills || [],
    intelligenceSkills: draft.intelligenceSkills || [],
    originSkills: draft.originSkills || [],
    versatilitySkills: draft.versatilitySkills || [],
    deformitySkills: draft.deformitySkills || [],
    gameMasterSkill: draft.originSpecialSelections?.gameMasterSkill
      ? [draft.originSpecialSelections.gameMasterSkill]
      : [],
    posthumousMemory:
      draft.raceSelections?.posthumousMemory?.type === "trained-skill"
        ? [draft.raceSelections.posthumousMemory.id]
        : [],
  };

  return [
    ...new Set(
      Object.entries(selections)
        .filter(([source]) => source !== excludedSource)
        .flatMap(([, ids]) => ids)
        .filter((id) => id && id !== "craft"),
    ),
  ];
}

export function isPowerRepeatable(powerId) {
  return Boolean(
    generalPowers[powerId]?.repeatable ||
    tormentaPowers[powerId]?.repeatable ||
    grantedPowers[powerId]?.repeatable,
  );
}
