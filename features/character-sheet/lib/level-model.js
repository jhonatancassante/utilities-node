import {
  getPowerOptions,
  powerCatalogs,
} from "@/features/character-sheet/lib/power-options.js";
import { classPowers } from "@/features/character-sheet/lib/rules/data/class-powers/index.js";

// Monta o "modelo" de um nível (classe, poder escolhido e opções) que os
// campos de escolha (`LevelPowerFields`, `ArcanistLevelChoices`,
// `ClassLevelChoices`) esperam. Usado pela lista de níveis e pelo modal de
// subir de nível.
export function buildLevelModel(progress, entry, index) {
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
    powerCatalogs[powerType]?.[classId]?.find?.(
      ({ id }) => id === entry.power?.id,
    ) ||
    powerCatalogs[powerType]?.[entry.power?.id] ||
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
