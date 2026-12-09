import { sizeModifiers } from "./data/attributes.js";
import { classes } from "./data/classes.js";
import { resolveRaceVariant } from "./data/races.js";
import { skills } from "./data/skills.js";

function normalizeSkillSpecialization(value) {
  return typeof value === "string"
    ? value
        .trim()
        .toLocaleLowerCase("pt-BR")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
    : "";
}

function getClass(classId) {
  const characterClass = classes[classId];

  if (!characterClass) {
    throw new Error(`Classe não encontrada: ${classId}.`);
  }

  return characterClass;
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
  skillSpecialization,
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

  const keyAttribute =
    skillAttributeOverrides[skillId] ||
    race?.traits?.skillAttributes?.[skillId] ||
    (skillId === "athletics" && race?.traits?.dexterityForAthletics
      ? "dexterity"
      : skill.attribute);
  const racialSkillBonus =
    race?.traits?.skillBonuses?.[skillId] ||
    (raceChoices.heritage
      ? 0
      : race?.traits?.[raceChoices.lineage]?.skillBonuses?.[skillId]) ||
    0;
  const skillBonusChoice = race?.traits?.skillBonusChoices?.[skillId];
  const selectedSpecialization = skillBonusChoice
    ? normalizeSkillSpecialization(raceChoices?.[skillBonusChoice.selectionKey])
    : "";
  const racialSpecializationBonus =
    selectedSpecialization &&
    selectedSpecialization === normalizeSkillSpecialization(skillSpecialization)
      ? skillBonusChoice.bonus
      : 0;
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
    racialSpecializationBonus +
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

export function getCombatManeuverSizeModifier({ raceId, raceChoices } = {}) {
  const race = raceId ? resolveRaceVariant(raceId, raceChoices) : null;

  if (raceId && !race) {
    throw new Error(`Raça não encontrada: ${raceId}.`);
  }

  return sizeModifiers[race?.traits?.size || "medium"].combatManeuvers;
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
  allowCharismaInHeavyArmor = false,
  maxDexterityInHeavyArmor = null,
} = {}) {
  const dexterity = attributes?.dexterity || 0;
  const charisma = attributes?.charisma || 0;
  const nobleLevel = classLevels.noble || 0;
  const buccaneerLevel = classLevels.buccaneer || 0;

  if (nobleLevel > 0) {
    return !wearingHeavyArmor || allowCharismaInHeavyArmor ? charisma : 0;
  }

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

  return dexterityBonus + buccaneerBonus;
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

export function calculateDerivedStats({
  attributes,
  classId,
  level = 1,
  classChoices = {},
  raceId,
  raceChoices = {},
  armorDefense = 0,
  shieldDefense = 0,
  otherDefense = 0,
  wearingHeavyArmor = false,
  armorIgnoresMovementPenalty = false,
  immobile = false,
  allowCharismaInHeavyArmor = false,
  overloaded = false,
  fanatic = false,
  additionalMovement = 0,
  generalPowerIds = [],
  armorSavingThrowBonuses = {},
  maxDexterityInHeavyArmor = null,
  additionalMana = 0,
  additionalFlight = null,
  additionalHitPoints = 0,
}) {
  if (!Number.isInteger(level) || level < 1 || level > 20) {
    throw new Error("O nível do personagem deve estar entre 1 e 20.");
  }

  const characterClass = getClass(classId);
  const race = raceId ? resolveRaceVariant(raceId, raceChoices) : null;

  if (raceId && !race) {
    throw new Error(`Raça não encontrada: ${raceId}.`);
  }

  const constitution = attributes?.constitution || 0;
  const racialHitPoints = race?.traits?.hitPoints || {};
  const firstLevelHitPoints =
    characterClass.hitPoints.initial +
    constitution +
    (racialHitPoints.initial || 0);
  const hitPointsPerLevel = Math.max(
    1,
    characterClass.hitPoints.perLevel +
      constitution +
      (racialHitPoints.perLevel || 0),
  );
  const hasVitality = generalPowerIds.includes("vitalidade");
  const hasIronWill = generalPowerIds.includes("vontade-de-ferro");
  const hasDodge = generalPowerIds.includes("esquiva");
  const hasKeenSenses = generalPowerIds.includes("sentidos-agucados");
  const maximumHitPoints =
    firstLevelHitPoints +
    (level - 1) * hitPointsPerLevel +
    (hasVitality ? level : 0) +
    additionalHitPoints +
    (race?.traits?.addAttributeToHitPoints
      ? attributes?.[race.traits.addAttributeToHitPoints] || 0
      : 0);
  const manaAttribute = characterClass.mana.attribute
    ? attributes?.[characterClass.mana.attribute] || 0
    : characterClass.mana.attributeChoice
      ? attributes?.[characterClass.magicPaths?.[classChoices.magicPath]] || 0
      : 0;

  if (
    characterClass.mana.attributeChoice &&
    !characterClass.mana.attributeChoice.includes(
      characterClass.magicPaths?.[classChoices.magicPath],
    )
  ) {
    throw new Error("Escolha um atributo-chave válido para a classe.");
  }

  const firstLevelManaBonus = characterClass.firstLevelManaBonus
    ? attributes?.[characterClass.firstLevelManaBonus.attribute] || 0
    : 0;
  const maximumMana =
    (characterClass.mana.perLevel + (race?.traits?.manaPerLevel || 0)) * level +
    (race?.traits?.manaPerOddLevel || 0) * Math.ceil(level / 2) +
    manaAttribute +
    firstLevelManaBonus +
    (hasIronWill ? Math.floor(level / 2) : 0) +
    additionalMana;

  return {
    level,
    maximumHitPoints,
    maximumMana,
    size: race?.traits?.size || "medium",
    movement: calculateMovement({
      raceId,
      raceChoices,
      wearingHeavyArmor,
      armorIgnoresMovementPenalty,
      overloaded,
      fanatic,
      additionalMovement,
      additionalFlight,
    }),
    defense:
      10 +
      calculateDefenseAttributeBonus({
        attributes,
        classLevels: { [classId]: level },
        wearingHeavyArmor,
        immobile,
        allowCharismaInHeavyArmor,
        maxDexterityInHeavyArmor,
      }) +
      (classId === "buccaneer"
        ? getBuccaneerDefenseBonus(level, { wearingHeavyArmor, immobile })
        : 0) +
      (typeof race?.traits?.defenseBonus === "number"
        ? race.traits.defenseBonus
        : 0) +
      armorDefense +
      shieldDefense +
      otherDefense +
      (hasDodge ? 2 : 0),
    savingThrowBonuses: {
      fortitude:
        (hasVitality ? 2 : 0) + (armorSavingThrowBonuses.fortitude || 0),
      reflexes: (hasDodge ? 2 : 0) + (armorSavingThrowBonuses.reflexes || 0),
      will: (hasIronWill ? 2 : 0) + (armorSavingThrowBonuses.will || 0),
    },
    situationalAbilities: {
      avoidsBeingUnawareOfUnperceivedEnemies: hasKeenSenses,
      rerollsConcealmentFailure: hasKeenSenses,
    },
    skillTrainingBonus: level <= 6 ? 2 : level <= 14 ? 4 : 6,
    halfLevel: Math.floor(level / 2),
  };
}
