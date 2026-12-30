import { POWER_CATEGORY_LABELS } from "@/features/character-sheet/lib/labels.ts";
import {
  describeClassPowerRequirement,
  formatGeneralPowerRequirement,
} from "@/features/character-sheet/lib/requirement-descriptions.ts";
import { racePowers } from "@/features/character-sheet/lib/rules/data/race-powers.ts";
import {
  collectOwnedRacePowers,
  getRacePowerMissingRequirements,
  getRacePowerPool,
  getRacePowerTier,
} from "@/features/character-sheet/lib/rules/race-powers.ts";
import {
  evaluateRequirements,
  type RequirementCharacter,
} from "@/features/character-sheet/lib/rules/choices.ts";
import type {
  OwnedPower,
  PowerChoiceType,
} from "@/features/character-sheet/lib/rules/progression.ts";
import type { SelectedPowers } from "@/features/character-sheet/lib/rules/progression-selections.ts";
import type { RaceSelections } from "@/features/character-sheet/lib/rules/data/races.ts";
import { evaluateClassPowerRequirements } from "@/features/character-sheet/lib/rules/class-powers.ts";
import { classPowers } from "@/features/character-sheet/lib/rules/data/class-powers/index.ts";
import {
  generalPowers,
  type Power,
} from "@/features/character-sheet/lib/rules/data/general-powers.ts";
import { tormentaPowers } from "@/features/character-sheet/lib/rules/data/tormenta-powers.ts";
import { divineGifts } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/divine-gifts.ts";
import { distinctionPowers } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

export const powerCatalogs = {
  race: racePowers,
  general: generalPowers,
  tormenta: tormentaPowers,
  distinction: distinctionPowers,
  gift: divineGifts,
  class: classPowers,
};

// Poder geral, da Tormenta, de distinção ou dádiva.
type CatalogPower = Power & { distinctionId?: string };

// Opção de poder com o que ainda falta para escolhê-la.
export type PowerOption = {
  id: string;
  name: string;
  description: string;
  group?: string;
  repeatable?: boolean;
  missingRequirements: string[];
};

// Poderes de raça já escolhidos na criação e nos níveis anteriores.
export type RacePowerContext = {
  raceId: string;
  raceChoices?: RaceSelections;
  previousChoices?: (OwnedPower & { tier?: string })[];
  characterLevel: number;
};

// Opções de poder de um nível, com os pré-requisitos que ainda faltam.
export function getPowerOptions({
  type,
  classId,
  character,
  selectedPowers,
  racePowerContext,
}: {
  type: PowerChoiceType;
  classId: string;
  character: RequirementCharacter;
  selectedPowers: SelectedPowers;
  racePowerContext?: RacePowerContext;
}): PowerOption[] {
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

  const catalog: Readonly<Record<string, CatalogPower>> =
    powerCatalogs[type] || {};
  return Object.values(catalog)
    .filter(
      (power) =>
        // Poderes de distinção: só os da distinção escolhida.
        type !== "distinction" ||
        (character.distinctionIds || []).includes(power.distinctionId!),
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

      return {
        ...power,
        // Só os gerais têm tipo; nas outras listas seria um grupo só.
        group:
          type === "general"
            ? POWER_CATEGORY_LABELS[power.category]
            : undefined,
        missingRequirements,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
}

// Poderes de raça (no lugar de um poder de classe), com o que ainda falta.
function getRacePowerOptions({
  raceId,
  raceChoices = {},
  previousChoices = [],
  characterLevel,
}: Partial<RacePowerContext> = {}) {
  const ownedIds = collectOwnedRacePowers(
    raceId!,
    raceChoices,
    previousChoices,
  ).map(({ id }) => id);
  const tierUsed = previousChoices.some(
    ({ tier }) => tier === getRacePowerTier(characterLevel!),
  );

  // Sem raça a lista é vazia; os ids são do próprio catálogo.
  return getRacePowerPool(raceId!)
    .map((id) => {
      const power = racePowers[id]!;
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
