import {
  getPowerOptions,
  powerCatalogs,
  type RacePowerContext,
} from "@/features/character-sheet/lib/power-options.ts";
import type { RequirementCharacter } from "@/features/character-sheet/lib/rules/choices.ts";
import { classPowers } from "@/features/character-sheet/lib/rules/data/class-powers/index.ts";
import type {
  PowerChoiceType,
  ProgressionLevel,
} from "@/features/character-sheet/lib/rules/progression.ts";
import type { SelectedPowers } from "@/features/character-sheet/lib/rules/progression-selections.ts";

// O que a evolução sabe do personagem ao chegar num nível.
export type LevelContext = {
  classId: string;
  classLevel: number;
  character: RequirementCharacter;
  selectedPowers: SelectedPowers;
  racePowerContext: RacePowerContext;
};

// Monta o "modelo" de um nível (classe, poder escolhido e opções) que os
// campos de escolha (`LevelPowerFields`, `ArcanistLevelChoices`,
// `ClassLevelChoices`) esperam. Usado pela lista de níveis e pelo modal de
// subir de nível.
export function buildLevelModel(
  progress: { getLevelContext: (index: number) => LevelContext },
  entry: ProgressionLevel,
  index: number,
) {
  const context = progress.getLevelContext(index);
  const { classId, classLevel } = context;
  const powerType = entry.power?.type || "";
  const powerOptions = powerType
    ? getPowerOptions({
        type: powerType,
        classId,
        character: context.character,
        selectedPowers: context.selectedPowers,
        racePowerContext: context.racePowerContext,
      })
    : [];
  const selectedPower =
    powerCatalogs[powerType as "class"]?.[classId]?.find?.(
      ({ id }) => id === entry.power?.id,
    ) ||
    powerCatalogs[powerType as Exclude<PowerChoiceType, "class">]?.[
      entry.power?.id as string
    ] ||
    classPowers[classId]?.find(({ id }) => id === entry.power?.id);

  return {
    entry,
    index,
    context,
    classId,
    classLevel,
    powerType,
    powerOptions,
    selectedPower,
  };
}
