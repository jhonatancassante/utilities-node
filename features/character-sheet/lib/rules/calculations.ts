import { sizeModifiers } from "@/features/character-sheet/lib/rules/data/attributes.js";
import { resolveRaceVariant } from "@/features/character-sheet/lib/rules/data/races.js";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.js";

// Atributo-chave da perícia, já com as trocas da raça, da origem e dos poderes.
export function getSkillAttribute({
  skillId,
  raceId,
  raceChoices = {},
  skillAttributeOverrides = {},
}) {
  const traits = raceId
    ? resolveRaceVariant(raceId, raceChoices)?.traits
    : null;

  return (
    skillAttributeOverrides[skillId] ||
    traits?.skillAttributes?.[skillId] ||
    (skillId === "athletics" && traits?.dexterityForAthletics
      ? "dexterity"
      : skills[skillId].attribute)
  );
}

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
}) {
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

  if (skill.trainedOnlyUses?.includes(useId) && !trained) {
    throw new Error("Este uso da perícia exige treinamento.");
  }

  const trainingBonus = trained ? (level <= 6 ? 2 : level <= 14 ? 4 : 6) : 0;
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
      : race?.traits?.[raceChoices.lineage]?.skillBonuses?.[skillId]) ||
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
    skill.armorPenalty || skill.armorPenaltyUses?.includes(useId);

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

export function calculateMovement({
  raceId,
  raceChoices = {},
  wearingHeavyArmor = false,
  armorIgnoresMovementPenalty = false,
  overloaded = false,
  fanatic = false,
  additionalMovement = 0,
  additionalFlight = null,
} = {}) {
  const race = raceId ? resolveRaceVariant(raceId, raceChoices) : null;

  if (raceId && !race) {
    throw new Error(`Raça não encontrada: ${raceId}.`);
  }

  const traits = race?.traits || {};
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
  const adjusted = (movement) => Math.max(0, movement + adjustment);
  const landMovement = adjusted(traits.landMovement ?? traits.movement ?? 9);
  const result = { land: landMovement };

  if (traits.swimmingMovement) {
    result.swimming = adjusted(traits.swimmingMovement);
  }

  if (traits.climbMovementEqualsLandMovement) {
    result.climbing = landMovement;
  }

  const flight = traits.flight || additionalFlight;
  if (flight) {
    result.flight = {
      movement: adjusted(
        flight.movementBonus === undefined
          ? flight.movement
          : (traits.landMovement ?? traits.movement ?? 9) +
              flight.movementBonus,
      ),
      costPerRound: flight.costPerRound,
    };
  }

  return result;
}

export function calculateDefenseAttributeBonus({
  attributes,
  classLevels = {},
  wearingHeavyArmor = false,
  immobile = false,
  maxDexterityInHeavyArmor = null,
} = {}) {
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
  { wearingHeavyArmor = false, immobile = false } = {},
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
  { constitution = 0, wearingArmor = false } = {},
) {
  return classLevel > 0 && !wearingArmor
    ? constitution + Math.floor((classLevel + 1) / 4)
    : 0;
}
