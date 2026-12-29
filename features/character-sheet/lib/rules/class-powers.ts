import {
  arcanistFamiliarOptions,
  barbarianTotems,
  druidAnimalCompanionTypes,
  druidWildShapeForms,
  hunterTrapRules,
  classPowers,
  getClassPowers,
  type ClassPower,
} from "@/features/character-sheet/lib/rules/data/class-powers/index.ts";
import type { AttributeId } from "@/features/character-sheet/lib/rules/data/attributes.ts";
import type { RequirementCharacter } from "./choices.ts";
import type {
  WildShapeForm,
  WildShapeTier,
} from "@/features/character-sheet/lib/rules/data/class-powers/druid.ts";

// O que os pré-requisitos de poder de classe consultam do personagem.
export type ClassPowerCharacter = RequirementCharacter & {
  classLevel?: number;
  classPath?: string;
  classPowerIds?: string[];
  // Caminho do cavaleiro, bênção do paladino e treino do treinador.
  classFeatureChoices?: Record<
    string,
    Record<string, string | undefined> | undefined
  >;
  bloodlineId?: string;
  worshipArton?: boolean;
  hasMusicalInstrument?: boolean;
  equipment?: { category?: string; armorCategory?: string }[];
  armorCategory?: string;
};

function getClassLevel(classId: string, character: ClassPowerCharacter) {
  if (character.classLevels != null) {
    return character.classLevels[classId] ?? 0;
  }

  return character.classLevel ?? 0;
}

function hasRequirement(
  requirement: string,
  classId: string,
  character: ClassPowerCharacter,
) {
  if (requirement.startsWith("class-feature:")) {
    const [, requiredClassId, featureId, expectedValue] =
      requirement.split(":");
    return (
      character.classFeatureChoices?.[requiredClassId!]?.[featureId!] ===
      expectedValue
    );
  }

  if (requirement.startsWith("devotee-except:")) {
    const excludedDeities = requirement
      .slice("devotee-except:".length)
      .split(",");
    return (
      Boolean(character.deity) &&
      !excludedDeities.includes(character.deity as string)
    );
  }

  if (requirement.startsWith("bloodline:")) {
    return character.bloodlineId === requirement.slice(10);
  }

  if (requirement.startsWith("prefix:")) {
    const [, prefix, minimum] = requirement.split(":");
    const selectedPowerIds = [
      ...(character.powers || []),
      ...(character.classPowerIds || []),
    ];
    const count = selectedPowerIds.filter((powerId) =>
      powerId.startsWith(prefix!),
    ).length;
    return count >= Number(minimum);
  }

  if (requirement.startsWith("druid-of:")) {
    const target = requirement.slice("druid-of:".length);
    return target === "arton"
      ? Boolean(character.worshipArton)
      : character.deity === target;
  }

  if (requirement.startsWith("not-power:")) {
    return !requirement
      .slice("not-power:".length)
      .split("-or-")
      .some((powerId) =>
        [
          ...(character.powers || []),
          ...(character.classPowerIds || []),
        ].includes(powerId),
      );
  }

  if (requirement.startsWith("class-level:")) {
    const requiredLevel = Number(requirement.split(":")[1]);
    return getClassLevel(classId, character) >= requiredLevel;
  }

  if (requirement.startsWith("path:")) {
    const paths = requirement.slice(5).split("-or-");
    const selectedPath = character.classPaths?.[classId] || character.classPath;
    return paths.includes(selectedPath as string);
  }

  if (requirement.startsWith("spell:")) {
    return (character.knownSpellIds || []).includes(requirement.slice(6));
  }

  if (requirement.startsWith("trained:")) {
    const skillId = requirement.slice(8);
    return (character.trainedSkills || []).includes(skillId);
  }

  if (requirement.startsWith("attribute:")) {
    const [, attribute, minimum] = requirement.split(":");
    return (
      (character.attributes?.[attribute as AttributeId] || 0) >= Number(minimum)
    );
  }

  if (requirement.startsWith("power:")) {
    const requiredPowerIds = requirement.slice(6).split("-or-");
    const selectedPowerIds = [
      ...(character.powers || []),
      ...(character.classPowerIds || []),
      ...(character.tormentaPowers || []),
    ];

    return requiredPowerIds.some((powerId) => {
      if (powerId === "dissipar-magia") {
        return (character.knownSpellIds || []).includes(powerId);
      }

      return selectedPowerIds.includes(powerId);
    });
  }

  if (requirement === "musical-instrument") {
    return Boolean(
      character.hasMusicalInstrument ||
      (character.equipment || []).some(
        (item) => item.category === "musical-instrument",
      ),
    );
  }

  if (requirement === "major-deity-devotee" || requirement === "devotee") {
    return Boolean(character.deity);
  }

  if (requirement === "shield-proficiency") {
    return (character.proficiencies || []).some((proficiency) =>
      ["shield", "shields"].includes(proficiency),
    );
  }

  if (requirement === "heavy-armor") {
    return (
      character.armorCategory === "heavy" ||
      (character.equipment || []).some(
        (item) => item.category === "armor" && item.armorCategory === "heavy",
      )
    );
  }

  if (requirement === "any-mass-power") {
    return (character.classPowerIds || []).some((powerId) =>
      powerId.startsWith("mass-"),
    );
  }

  return false;
}

export function evaluateClassPowerRequirements(
  classId: string,
  power: Pick<ClassPower, "requirements">,
  character: ClassPowerCharacter = {},
) {
  const missing = (power.requirements || []).filter(
    (requirement) => !hasRequirement(requirement, classId, character),
  );

  return { eligible: missing.length === 0, missing };
}

export function getAvailableClassPowers(
  classId: string,
  character: ClassPowerCharacter = {},
) {
  const classLevel = getClassLevel(classId, character);

  if (classLevel < 2) {
    return [];
  }

  const selectedIds = new Set([
    ...(character.powers || []),
    ...(character.classPowerIds || []),
  ]);

  return getClassPowers(classId).filter((power) => {
    const { eligible } = evaluateClassPowerRequirements(
      classId,
      power,
      character,
    );
    return eligible && (power.repeatable || !selectedIds.has(power.id));
  });
}

export function getClassPowerById(classId: string, powerId: string) {
  const power = (classPowers[classId] || []).find(
    (entry) => entry.id === powerId,
  );

  if (!power) {
    throw new Error(
      `Poder ${powerId} não encontrado para a classe ${classId}.`,
    );
  }

  return power;
}

type ClassPowerSelectionInput = {
  classId: string;
  powerIds?: string[];
  character?: ClassPowerCharacter;
};

export function validateClassPowerSelection({
  classId,
  powerIds = [],
  character = {},
}: ClassPowerSelectionInput) {
  const errors: string[] = [];
  const powers = powerIds.map((powerId) => getClassPowerById(classId, powerId));

  for (const [index, power] of powers.entries()) {
    if (!power.repeatable && powerIds.indexOf(power.id) !== index) {
      errors.push(
        `O poder ${power.name} não pode ser escolhido mais de uma vez.`,
      );
    }

    const available = getAvailableClassPowers(classId, {
      ...character,
      classPowerIds: [
        ...(character.classPowerIds || []),
        ...powerIds.slice(0, index),
      ],
    });

    if (!available.some((option) => option.id === power.id)) {
      errors.push(`Os pré-requisitos de ${power.name} não foram atendidos.`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    selected: errors.length === 0 ? powerIds : [],
  };
}

export { getClassPowers } from "@/features/character-sheet/lib/rules/data/class-powers/index.ts";

export function getArcanistFamiliarOption(optionId: string) {
  const option = arcanistFamiliarOptions[optionId];

  if (!option) {
    throw new Error(`Opção de familiar inválida: ${optionId}.`);
  }
  return option;
}

export function getBarbarianTotem(totemId: string) {
  const totem = barbarianTotems[totemId];

  if (!totem) {
    throw new Error(`Totem bárbaro inválido: ${totemId}.`);
  }
  return totem;
}

export function getDruidAnimalCompanionType(typeId: string) {
  const type = druidAnimalCompanionTypes[typeId];

  if (!type) {
    throw new Error(`Tipo de companheiro animal inválido: ${typeId}.`);
  }
  return type;
}

export function getHunterTrapRules() {
  return hunterTrapRules;
}

type DruidWildShapeFormInput = {
  formId: string;
  tier?: WildShapeTier;
  classLevel: number;
  movementType?: string;
};

export function getDruidWildShapeForm({
  formId,
  tier = "basic",
  classLevel,
  movementType,
}: DruidWildShapeFormInput) {
  const form = druidWildShapeForms[formId];

  if (!form) {
    throw new Error(`Forma selvagem inválida: ${formId}.`);
  }
  if (!["basic", "improved", "superior"].includes(tier)) {
    throw new Error("Patamar de forma selvagem inválido.");
  }
  if (!Number.isInteger(classLevel) || classLevel < 2 || classLevel > 20) {
    throw new Error("A Forma Selvagem exige pelo menos 2 níveis de druida.");
  }
  if (tier === "improved" && classLevel < 6) {
    throw new Error("A forma aprimorada exige pelo menos 6 níveis de druida.");
  }
  if (tier === "superior" && classLevel < 12) {
    throw new Error("A forma superior exige pelo menos 12 níveis de druida.");
  }

  const rules: WildShapeForm["basic"] & {
    selectedMovement?: { type: string; value: number };
  } = { ...form[tier] };

  if (rules.movementOptions) {
    if (!movementType || !Object.hasOwn(rules.movementOptions, movementType)) {
      throw new Error(
        "Escolha uma opção de deslocamento válida para a forma veloz.",
      );
    }
    rules.selectedMovement = {
      type: movementType,
      value: rules.movementOptions[movementType]!,
    };
  }

  return { formId, tier, rules };
}
