import {
  describeClassPowerRequirement,
  formatGeneralPowerRequirement,
} from "@/features/character-sheet/lib/requirement-descriptions.js";
import { evaluateRequirements } from "@/features/character-sheet/lib/rules/choices.js";
import { evaluateClassPowerRequirements } from "@/features/character-sheet/lib/rules/class-powers.js";
import { classPowers } from "@/features/character-sheet/lib/rules/data/class-powers/index.js";
import { generalPowers } from "@/features/character-sheet/lib/rules/data/general-powers.js";
import { tormentaPowers } from "@/features/character-sheet/lib/rules/data/tormenta-powers.js";

export const powerCatalogs = {
  general: generalPowers,
  tormenta: tormentaPowers,
  class: classPowers,
};

// Opções de poder de um nível, com os pré-requisitos que ainda faltam.
export function getPowerOptions({ type, classId, character, selectedPowers }) {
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
        powers: [...selectedPowers.general, ...selectedPowers.class],
        tormentaPowers: selectedPowers.tormenta,
      });
      const missingRequirements = requirements.missing.map(
        formatGeneralPowerRequirement,
      );
      if (!power.repeatable && selectedPowers[type].includes(power.id)) {
        missingRequirements.push("Já escolhido em um nível anterior");
      }

      return { ...power, missingRequirements };
    })
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
}
