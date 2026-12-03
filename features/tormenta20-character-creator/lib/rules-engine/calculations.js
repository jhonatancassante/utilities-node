import { classes } from "./data/classes.js";
import { skills } from "./data/skills.js";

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
}) {
  const skill = skills[skillId];

  if (!skill) {
    throw new Error(`Perícia não encontrada: ${skillId}.`);
  }

  if (!Number.isInteger(level) || level < 1 || level > 20) {
    throw new Error("O nível do personagem deve estar entre 1 e 20.");
  }

  if (skill.trainedOnly && !trained) {
    throw new Error("Esta perícia exige treinamento.");
  }

  const trainingBonus = trained
    ? level <= 6
      ? 2
      : level <= 14
        ? 4
        : 6
    : 0;

  return (
    Math.floor(level / 2) +
    (attributes?.[skill.attribute] || 0) +
    trainingBonus +
    otherBonus +
    (skill.armorPenalty ? armorPenalty : 0)
  );
}

export function calculateDerivedStats({
  attributes,
  classId,
  level = 1,
  classChoices = {},
  armorDefense = 0,
  shieldDefense = 0,
  otherDefense = 0,
}) {
  if (!Number.isInteger(level) || level < 1 || level > 20) {
    throw new Error("O nível do personagem deve estar entre 1 e 20.");
  }

  const characterClass = getClass(classId);
  const constitution = attributes?.constitution || 0;
  const dexterity = attributes?.dexterity || 0;
  const firstLevelHitPoints =
    characterClass.hitPoints.initial + constitution;
  const hitPointsPerLevel = Math.max(
    1,
    characterClass.hitPoints.perLevel + constitution,
  );
  const maximumHitPoints =
    firstLevelHitPoints + (level - 1) * hitPointsPerLevel;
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

  const maximumMana = characterClass.mana.perLevel * level + manaAttribute;

  return {
    level,
    maximumHitPoints,
    maximumMana,
    defense:
      10 + dexterity + armorDefense + shieldDefense + otherDefense,
    skillTrainingBonus: level <= 6 ? 2 : level <= 14 ? 4 : 6,
    halfLevel: Math.floor(level / 2),
  };
}
