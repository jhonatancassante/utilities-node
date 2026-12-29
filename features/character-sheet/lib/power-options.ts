import {
  describeClassPowerRequirement,
  formatGeneralPowerRequirement,
} from "@/features/character-sheet/lib/requirement-descriptions.js";
import { racePowers } from "@/features/character-sheet/lib/rules/data/race-powers.js";
import {
  collectOwnedRacePowers,
  getRacePowerMissingRequirements,
  getRacePowerPool,
  getRacePowerTier,
} from "@/features/character-sheet/lib/rules/race-powers.js";
import { evaluateRequirements } from "@/features/character-sheet/lib/rules/choices.js";
import { evaluateClassPowerRequirements } from "@/features/character-sheet/lib/rules/class-powers.js";
import { classPowers } from "@/features/character-sheet/lib/rules/data/class-powers/index.js";
import { generalPowers } from "@/features/character-sheet/lib/rules/data/general-powers.js";
import { tormentaPowers } from "@/features/character-sheet/lib/rules/data/tormenta-powers.js";
import { divineGifts } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/divine-gifts.js";
import { distinctionPowers } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.js";

export const powerCatalogs = {
  race: racePowers,
  general: generalPowers,
  tormenta: tormentaPowers,
  distinction: distinctionPowers,
  gift: divineGifts,
  class: classPowers,
};

// Opções de poder de um nível, com os pré-requisitos que ainda faltam.
export function getPowerOptions({
  type,
  classId,
  character,
  selectedPowers,
  racePowerContext,
}) {
  if (type === "race") {
    return getRacePowerOptions(racePowerContext);
  }

  if (type === "class") {
    return (classPowers[classId] || [])
      .map((power) => {
        const requirements = evaluateClassPowerRequirements(classId, power, {
          ...character,
          classPowerIds: selectedPowers.class,
        });
        const missingRequirements = requirements.missing.map((requirement) =>
          describeClassPowerRequirement(requirement, classId),
        );
        if (!power.repeatable && selectedPowers.class.includes(power.id)) {
          missingRequirements.push("Já escolhido em um nível anterior");
        }

        return { ...power, missingRequirements };
      })
      .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  }

  const catalog = powerCatalogs[type] || {};
  return Object.values(catalog)
    .filter(
      (power) =>
        // Poderes de distinção: só os da distinção escolhida.
        type !== "distinction" ||
        (character.distinctionIds || []).includes(power.distinctionId),
    )
    .map((power) => {
      const requirements = evaluateRequirements(power.requirements, {
        ...character,
        trainedSkills: character.trainedSkills?.length
          ? [...character.trainedSkills, "chosen-skill"]
          : [],
        proficiencies:
          power.id === "foco-em-arma"
            ? [...(character.proficiencies || []), "chosen-weapon"]
            : character.proficiencies,
        powers: [
          ...selectedPowers.general,
          ...selectedPowers.class,
          ...(selectedPowers.distinction || []),
          ...(selectedPowers.gift || []),
        ],
        tormentaPowers: selectedPowers.tormenta,
      });
      const missingRequirements = requirements.missing.map(
        formatGeneralPowerRequirement,
      );
      if (!power.repeatable && selectedPowers[type]?.includes(power.id)) {
        missingRequirements.push("Já escolhido em um nível anterior");
      }

      return { ...power, missingRequirements };
    })
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
}

// Poderes de raça (no lugar de um poder de classe), com o que ainda falta.
function getRacePowerOptions({
  raceId,
  raceChoices = {},
  previousChoices = [],
  characterLevel,
} = {}) {
  const ownedIds = collectOwnedRacePowers(
    raceId,
    raceChoices,
    previousChoices,
  ).map(({ id }) => id);
  const tierUsed = previousChoices.some(
    ({ tier }) => tier === getRacePowerTier(characterLevel),
  );

  return getRacePowerPool(raceId)
    .map((id) => {
      const power = racePowers[id];
      const missingRequirements = getRacePowerMissingRequirements(power, {
        ownedIds,
        energySource: raceChoices.energySource,
      });

      if (!power.repeatable && ownedIds.includes(id)) {
        missingRequirements.push("Já escolhido");
      }
      if (tierUsed) {
        missingRequirements.push("Já escolheu um poder de raça neste patamar");
      }

      return { ...power, missingRequirements };
    })
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
}
