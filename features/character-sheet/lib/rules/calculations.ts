import {
  sizeModifiers,
  type AttributeId,
  type AttributeModifiers,
} from "@/features/character-sheet/lib/rules/data/attributes.ts";
import {
  resolveRaceVariant,
  type LineageId,
  type RaceSelections,
  type RaceTraits,
} from "@/features/character-sheet/lib/rules/data/races.ts";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.ts";

type SkillAttributeOverrides = Record<string, AttributeId>;

// Voo de um poder: o deslocamento é fixo ou soma ao deslocamento em terra.
export type Flight = {
  movement?: number;
  costPerRound: number;
  movementBonus?: number;
};

export type Movement = {
  land: number;
  swimming?: number;
  climbing?: number;
  flight?: { movement: number; costPerRound: number };
};

type SkillAttributeInput = {
  skillId: string;
  raceId?: string | null;
  raceChoices?: RaceSelections;
  skillAttributeOverrides?: SkillAttributeOverrides;
};

// Bônus de treinamento em perícias, pelo nível do personagem (p. 114).
export const getTrainingBonus = (level: number) =>
  level <= 6 ? 2 : level <= 14 ? 4 : 6;

// Atributo-chave da perícia, já com as trocas da raça, da origem e dos poderes.
export function getSkillAttribute({
  skillId,
  raceId,
  raceChoices = {},
  skillAttributeOverrides = {},
}: SkillAttributeInput) {
  const traits = raceId
    ? resolveRaceVariant(raceId, raceChoices)?.traits
    : null;

  return (
    skillAttributeOverrides[skillId] ||
    traits?.skillAttributes?.[skillId] ||
    (skillId === "athletics" && traits?.dexterityForAthletics
      ? "dexterity"
      : skills[skillId]!.attribute)
  );
}

type SkillBonusInput = {
  skillId: string;
  attributes?: AttributeModifiers;
  level: number;
  trained?: boolean;
  otherBonus?: number;
  armorPenalty?: number;
  nonProficiencyPenalty?: number;
  raceId?: string | null;
  raceChoices?: RaceSelections;
  skillAttributeOverrides?: SkillAttributeOverrides;
  useId?: string;
  environment?: string;
  wearingArmor?: boolean;
  heavyClothing?: boolean;
  canUseUntrained?: boolean;
};

export function calculateSkillBonus({
  skillId,
  attributes,
  level,
  trained = false,
  otherBonus = 0,
  armorPenalty = 0,
  nonProficiencyPenalty = 0,
  raceId,
  raceChoices = {},
  skillAttributeOverrides = {},
  useId,
  environment,
  wearingArmor = false,
  heavyClothing = false,
  canUseUntrained = false,
}: SkillBonusInput) {
  const skill = skills[skillId];

  if (!skill) {
    throw new Error(`Perícia não encontrada: ${skillId}.`);
  }

  if (!Number.isInteger(level) || level < 1 || level > 20) {
    throw new Error("O nível do personagem deve estar entre 1 e 20.");
  }

  if (skill.trainedOnly && !trained && !canUseUntrained) {
    throw new Error("Esta perícia exige treinamento.");
  }

  // Sem uso informado (`undefined`), a lista não o encontra.
  if (skill.trainedOnlyUses?.includes(useId as string) && !trained) {
    throw new Error("Este uso da perícia exige treinamento.");
  }

  const trainingBonus = trained ? getTrainingBonus(level) : 0;
  const race = raceId ? resolveRaceVariant(raceId, raceChoices) : null;

  if (raceId && !race) {
    throw new Error(`Raça não encontrada: ${raceId}.`);
  }

  const keyAttribute = getSkillAttribute({
    skillId,
    raceId,
    raceChoices,
    skillAttributeOverrides,
  });
  const racialSkillBonus =
    race?.traits?.skillBonuses?.[skillId] ||
    (raceChoices.heritage
      ? 0
      : race?.traits?.[raceChoices.lineage as LineageId]?.skillBonuses?.[
          skillId
        ]) ||
    0;
  const undergroundBonus =
    environment === "underground" && raceId === "dwarf"
      ? skillId === "perception" || skillId === "survival"
        ? 2
        : 0
      : 0;
  const trogStealthBonus =
    raceId === "trog" &&
    skillId === "stealth" &&
    !wearingArmor &&
    !heavyClothing
      ? 5
      : 0;
  const size = sizeModifiers[race?.traits?.size || "medium"];
  const sizeStealthBonus = skillId === "stealth" ? size.stealth : 0;
  const hasArmorPenalty =
    skill.armorPenalty || skill.armorPenaltyUses?.includes(useId as string);

  return (
    Math.floor(level / 2) +
    (attributes?.[keyAttribute] || 0) +
    trainingBonus +
    otherBonus +
    racialSkillBonus +
    undergroundBonus +
    trogStealthBonus +
    sizeStealthBonus +
    (hasArmorPenalty ? armorPenalty + (race?.traits?.armorPenalty || 0) : 0) +
    // Armadura ou escudo sem proficiência: a penalidade vale para as demais
    // perícias de Força e Destreza (as marcadas já a recebem por inteiro).
    (!hasArmorPenalty && ["strength", "dexterity"].includes(keyAttribute)
      ? nonProficiencyPenalty
      : 0)
  );
}

type MovementInput = {
  raceId?: string | null;
  raceChoices?: RaceSelections;
  wearingHeavyArmor?: boolean;
  armorIgnoresMovementPenalty?: boolean;
  overloaded?: boolean;
  fanatic?: boolean;
  additionalMovement?: number;
  additionalFlight?: Flight | null;
};

export function calculateMovement({
  raceId,
  raceChoices = {},
  wearingHeavyArmor = false,
  armorIgnoresMovementPenalty = false,
  overloaded = false,
  fanatic = false,
  additionalMovement = 0,
  additionalFlight = null,
}: MovementInput = {}) {
  const race = raceId ? resolveRaceVariant(raceId, raceChoices) : null;

  if (raceId && !race) {
    throw new Error(`Raça não encontrada: ${raceId}.`);
  }

  const traits: RaceTraits = race?.traits || {};
  const ignoresArmorAndLoad = traits.ignoresArmorAndLoadMovementPenalty;
  const armorPenalty =
    wearingHeavyArmor &&
    !armorIgnoresMovementPenalty &&
    !ignoresArmorAndLoad &&
    !fanatic
      ? 3
      : 0;
  const loadPenalty = overloaded && !ignoresArmorAndLoad ? 3 : 0;
  const adjustment = additionalMovement - armorPenalty - loadPenalty;
  const adjusted = (movement: number) => Math.max(0, movement + adjustment);
  const landMovement = adjusted(traits.landMovement ?? traits.movement ?? 9);
  const result: Movement = { land: landMovement };

  if (traits.swimmingMovement) {
    result.swimming = adjusted(traits.swimmingMovement);
  }

  if (traits.climbMovementEqualsLandMovement) {
    result.climbing = landMovement;
  }

  const flight: Flight | null | undefined = traits.flight || additionalFlight;
  if (flight) {
    result.flight = {
      movement: adjusted(
        flight.movementBonus === undefined
          ? // Sem bônus, o voo traz sempre o deslocamento.
            flight.movement!
          : (traits.landMovement ?? traits.movement ?? 9) +
              flight.movementBonus,
      ),
      costPerRound: flight.costPerRound,
    };
  }

  return result;
}

type DefenseAttributeBonusInput = {
  attributes?: AttributeModifiers;
  classLevels?: Record<string, number>;
  wearingHeavyArmor?: boolean;
  immobile?: boolean;
  maxDexterityInHeavyArmor?: number | null;
};

export function calculateDefenseAttributeBonus({
  attributes,
  classLevels = {},
  wearingHeavyArmor = false,
  immobile = false,
  maxDexterityInHeavyArmor = null,
}: DefenseAttributeBonusInput = {}) {
  const dexterity = attributes?.dexterity || 0;
  const charisma = attributes?.charisma || 0;
  const nobleLevel = classLevels.noble || 0;
  const buccaneerLevel = classLevels.buccaneer || 0;

  // Armadura pesada anula a Destreza na Defesa; a de mitral permite até 2.
  const dexterityBonus = wearingHeavyArmor
    ? maxDexterityInHeavyArmor === null
      ? 0
      : Math.min(dexterity, maxDexterityInHeavyArmor)
    : dexterity;
  const buccaneerBonus =
    buccaneerLevel > 0 && !wearingHeavyArmor && !immobile
      ? Math.min(charisma, buccaneerLevel)
      : 0;

  const defenseBonus = dexterityBonus + buccaneerBonus;

  // Autoconfiança: o Nobre pode trocar a Destreza pelo Carisma, então vale o maior.
  return nobleLevel > 0 && !wearingHeavyArmor
    ? Math.max(defenseBonus, charisma)
    : defenseBonus;
}

export function getBuccaneerDefenseBonus(
  classLevel = 0,
  {
    wearingHeavyArmor = false,
    immobile = false,
  }: { wearingHeavyArmor?: boolean; immobile?: boolean } = {},
) {
  if (wearingHeavyArmor || immobile) {
    return 0;
  }

  return Math.floor((classLevel + 1) / 4);
}

// Tanga de Peles (Machado de Pedra): sem armadura, soma a Constituição na
// Defesa, com +1 no 3º nível e a cada quatro níveis.
export function getLoinclothDefenseBonus(
  classLevel = 0,
  {
    constitution = 0,
    wearingArmor = false,
  }: { constitution?: number; wearingArmor?: boolean } = {},
) {
  return classLevel > 0 && !wearingArmor
    ? constitution + Math.floor((classLevel + 1) / 4)
    : 0;
}
