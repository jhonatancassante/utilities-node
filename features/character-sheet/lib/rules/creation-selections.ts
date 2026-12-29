import type { CharacterDraft } from "./creation-draft.ts";
import { generalPowers } from "@/features/character-sheet/lib/rules/data/general-powers.ts";
import { grantedPowers } from "@/features/character-sheet/lib/rules/data/granted-powers.ts";
import { tormentaPowers } from "@/features/character-sheet/lib/rules/data/tormenta-powers.ts";

export function getSelectedSkillIds(
  draft: Partial<CharacterDraft>,
  excludedSource?: string | null,
  fixedSkills: string[] = [],
) {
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
    gameMasterSkill: draft.originSpecialSelections?.gameMasterSkill
      ? [draft.originSpecialSelections.gameMasterSkill]
      : [],
    posthumousMemory:
      draft.raceSelections?.posthumousMemory?.type === "trained-skill"
        ? [draft.raceSelections.posthumousMemory.id]
        : [],
  };

  return [
    // `filter` tirou os vazios.
    ...new Set(
      Object.entries(selections)
        .filter(([source]) => source !== excludedSource)
        .flatMap(([, ids]) => ids)
        .filter((id) => id && id !== "craft") as string[],
    ),
  ];
}

export function isPowerRepeatable(powerId: string) {
  return Boolean(
    generalPowers[powerId]?.repeatable ||
    tormentaPowers[powerId]?.repeatable ||
    grantedPowers[powerId]?.repeatable,
  );
}
