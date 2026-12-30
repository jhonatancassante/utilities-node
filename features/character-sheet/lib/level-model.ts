import {
  getPowerOptions,
  powerCatalogs,
  type RacePowerContext,
} from "@/features/character-sheet/lib/power-options.ts";
import type { RequirementCharacter } from "@/features/character-sheet/lib/rules/choices.ts";
import type { AttributeModifiers } from "@/features/character-sheet/lib/rules/data/attributes.ts";
import type { DistinctionPower } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";
import type { DivineGift } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/divine-gifts.ts";
import {
  classPowers,
  type ClassPowerEffect,
} from "@/features/character-sheet/lib/rules/data/class-powers/index.ts";
import type { RacePower } from "@/features/character-sheet/lib/rules/data/race-powers.ts";
import type {
  PowerChoiceType,
  ProgressionLevel,
} from "@/features/character-sheet/lib/rules/progression.ts";
import type { SelectedPowers } from "@/features/character-sheet/lib/rules/progression-selections.ts";

// O que a evolução sabe do personagem ao chegar num nível.
export type LevelContext = {
  classId: string;
  classLevel: number;
  character: RequirementCharacter & {
    level: number;
    trainedSkills: string[];
    attributes: AttributeModifiers;
    distinctionIds: string[];
    divineStatus: number;
    // Atributos já aumentados, por patamar.
    attributeIncreaseSelections?: Record<string, Record<string, boolean>>;
  };
  previousExplorerTerrainBonuses: Record<string, number>;
  selectedPowers: SelectedPowers;
  racePowerContext: RacePowerContext;
};

// Poder de qualquer catálogo, com os campos que só alguns deles têm.
type LevelPower = {
  id: string;
  name: string;
  description: string;
  effectDescription?: string;
  effect?: ClassPowerEffect;
  // Dádiva, distinção e raça, nesta ordem.
  option?: DivineGift["option"];
  optionRule?: DistinctionPower["optionRule"];
  options?: RacePower["options"];
};

export type LevelModel = ReturnType<typeof buildLevelModel>;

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
  const selectedPower: LevelPower | undefined =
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
