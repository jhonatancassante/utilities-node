import {
  calculateDefenseAttributeBonus,
  calculateMovement,
  getBuccaneerDefenseBonus,
  getLoinclothDefenseBonus,
  type Flight,
} from "./calculations.ts";
import { getClassLevelFeatures } from "@/features/character-sheet/lib/rules/data/class-progressions.ts";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";
import {
  resolveRaceVariant,
  type RaceSelections,
} from "@/features/character-sheet/lib/rules/data/races.ts";
import type {
  AttributeId,
  AttributeModifiers,
} from "@/features/character-sheet/lib/rules/data/attributes.ts";
import type {
  ClassChoices,
  FeatureChoices,
} from "@/features/character-sheet/lib/rules/creation-draft.ts";
import type { ArcanistPath } from "@/features/character-sheet/lib/rules/constants.ts";
import type { SkillBonuses } from "@/features/character-sheet/lib/rules/data/skills.ts";

export type PowerChoiceType =
  "class" | "general" | "tormenta" | "race" | "distinction" | "gift";

// Informações extras do poder escolhido (perícia, magia, arma...).
export type PowerChoiceOptions = {
  [option: string]: string | string[] | undefined;
  skillId?: string;
  skillIds?: string[];
  craftSpecialization?: string;
  attributeId?: string;
  // Magia que o poder ensina; a que ele só melhora fica em `focusSpellId`.
  spellId?: string;
  focusSpellId?: string;
  schoolId?: string;
  weaponId?: string;
  proficiencyId?: string;
  totemId?: string;
  familiarId?: string;
  mascotId?: string;
  teachedTrick?: string;
  conceptId?: string;
  element?: string;
  powerRef?: string;
};

// Poder escolhido num nível. Vazio (`id: ""`) enquanto só o tipo foi marcado.
export type PowerChoice = {
  type: PowerChoiceType;
  id: string;
  options?: PowerChoiceOptions;
};

// Um poder já escolhido, com as informações extras.
export type OwnedPower = {
  id: string;
  options?: PowerChoiceOptions;
};

// Um nível do personagem, como fica gravado em `progression.levels`.
export type ProgressionLevel = {
  classId: string;
  power?: PowerChoice;
  featureChoices?: FeatureChoices;
  distinctionId?: string;
  // Só em arquivos antigos.
  powerOptions?: Record<string, unknown>;
};

// Escolhas de cada classe (caminho e linhagem do arcanista), pelo id dela.
export type ClassChoicesById = Record<string, ClassChoices | undefined>;

// Evolução gravada na ficha.
export type Progression = {
  levels: ProgressionLevel[];
  classChoices: ClassChoicesById;
};

// Nível em cada classe, pelo id dela.
export type ClassLevels = Record<string, number>;

export const characterLevels = Object.freeze([
  { level: 1, experience: 0 },
  { level: 2, experience: 1000 },
  { level: 3, experience: 3000 },
  { level: 4, experience: 6000 },
  { level: 5, experience: 10000 },
  { level: 6, experience: 15000 },
  { level: 7, experience: 21000 },
  { level: 8, experience: 28000 },
  { level: 9, experience: 36000 },
  { level: 10, experience: 45000 },
  { level: 11, experience: 55000 },
  { level: 12, experience: 66000 },
  { level: 13, experience: 78000 },
  { level: 14, experience: 91000 },
  { level: 15, experience: 105000 },
  { level: 16, experience: 120000 },
  { level: 17, experience: 136000 },
  { level: 18, experience: 153000 },
  { level: 19, experience: 171000 },
  { level: 20, experience: 190000 },
]);

export function getCharacterLevel(experience: number) {
  if (!Number.isInteger(experience) || experience < 0) {
    throw new Error("A experiência deve ser um número inteiro não negativo.");
  }

  return characterLevels.reduce(
    (level, entry) => (experience >= entry.experience ? entry.level : level),
    1,
  );
}

export function getSkillTrainingBonus(level: number) {
  if (!Number.isInteger(level) || level < 1 || level > 20) {
    throw new Error("O nível do personagem deve estar entre 1 e 20.");
  }

  if (level >= 15) {
    return 6;
  }
  if (level >= 7) {
    return 4;
  }
  return 2;
}

export function getSkillLevelBonus(level: number) {
  if (!Number.isInteger(level) || level < 1 || level > 20) {
    throw new Error("O nível do personagem deve estar entre 1 e 20.");
  }

  return Math.floor(level / 2);
}

// Bônus de PM pela quantidade de Virtudes Paladinescas (Jogo do Ano v1.3).
const PALADIN_VIRTUE_MANA_BONUS = Object.freeze([0, 1, 3, 6, 10, 15]);

export function getPaladinVirtueManaBonus(virtueCount?: number) {
  const count = Math.min(Math.max(0, virtueCount || 0), 5);

  return PALADIN_VIRTUE_MANA_BONUS[count]!;
}

type MulticlassStatsInput = {
  attributes?: AttributeModifiers;
  classLevels: ClassLevels;
  primaryClassId?: string | null;
  classChoices?: ClassChoicesById;
  raceId?: string | null;
  raceChoices?: RaceSelections;
  additionalManaBonusAttributes?: AttributeId[];
  additionalMana?: number;
  armorDefense?: number;
  shieldDefense?: number;
  otherDefense?: number;
  wearingArmor?: boolean;
  wearingHeavyArmor?: boolean;
  armorIgnoresMovementPenalty?: boolean;
  immobile?: boolean;
  maxDexterityInHeavyArmor?: number | null;
  overloaded?: boolean;
  fanatic?: boolean;
  additionalMovement?: number;
  generalPowerIds?: string[];
  armorSavingThrowBonuses?: SkillBonuses;
  additionalFlight?: Flight | null;
  additionalHitPoints?: number;
};

export function calculateMulticlassStats({
  attributes,
  classLevels,
  primaryClassId,
  classChoices = {},
  raceId,
  raceChoices = {},
  additionalManaBonusAttributes = [],
  additionalMana = 0,
  armorDefense = 0,
  shieldDefense = 0,
  otherDefense = 0,
  wearingArmor = false,
  wearingHeavyArmor = false,
  armorIgnoresMovementPenalty = false,
  immobile = false,
  maxDexterityInHeavyArmor = null,
  overloaded = false,
  fanatic = false,
  additionalMovement = 0,
  generalPowerIds = [],
  armorSavingThrowBonuses = {},
  additionalFlight = null,
  additionalHitPoints = 0,
}: MulticlassStatsInput) {
  const classEntries = Object.entries(classLevels || {});

  if (
    classEntries.some(
      ([, level]) => !Number.isInteger(level) || level < 0 || level > 20,
    )
  ) {
    throw new Error("O nível de cada classe deve estar entre 0 e 20.");
  }

  const entries = classEntries.filter(([, level]) => level > 0);

  if (entries.length === 0) {
    throw new Error("Informe ao menos um nível de classe.");
  }

  const characterLevel = entries.reduce((total, [, level]) => total + level, 0);
  const race = raceId ? resolveRaceVariant(raceId, raceChoices) : null;

  if (raceId && !race) {
    throw new Error(`Raça não encontrada: ${raceId}.`);
  }
  const effectivePrimaryClassId =
    primaryClassId || (entries.length === 1 ? entries[0]![0] : null);

  if (
    !effectivePrimaryClassId ||
    !entries.some(([classId]) => classId === effectivePrimaryClassId)
  ) {
    throw new Error("Informe a classe em que o personagem começou.");
  }

  if (
    entries.some(([, level]) => !Number.isInteger(level) || level < 1) ||
    characterLevel > 20
  ) {
    throw new Error("A soma dos níveis de classe deve estar entre 1 e 20.");
  }

  let maximumHitPoints = 0;
  let maximumMana = 0;
  const manaBonusAttributes = new Set(additionalManaBonusAttributes);

  for (const [classId, level] of entries) {
    const characterClass = classes[classId];

    if (!characterClass) {
      throw new Error(`Classe não encontrada: ${classId}.`);
    }

    const constitution = attributes?.constitution || 0;
    const racialHitPoints: { initial?: number; perLevel?: number } =
      race?.traits?.hitPoints || {};
    const isPrimaryClass = classId === effectivePrimaryClassId;
    const firstLevelHitPoints = isPrimaryClass
      ? characterClass.hitPoints.initial +
        constitution +
        (racialHitPoints.initial || 0)
      : Math.max(
          1,
          characterClass.hitPoints.perLevel +
            constitution +
            (racialHitPoints.perLevel || 0),
        );
    const additionalLevels = level - 1;
    const hitPointsPerLevel = Math.max(
      1,
      characterClass.hitPoints.perLevel +
        constitution +
        (racialHitPoints.perLevel || 0),
    );

    maximumHitPoints +=
      firstLevelHitPoints + additionalLevels * hitPointsPerLevel;

    const manaAttributeId = characterClass.mana.attribute
      ? characterClass.mana.attribute
      : characterClass.mana.attributeChoice
        ? characterClass.magicPaths?.[
            classChoices[classId]?.magicPath as ArcanistPath
          ]
        : null;

    if (
      characterClass.mana.attributeChoice &&
      // Sem caminho, `includes` recebe o vazio e a escolha é recusada.
      !characterClass.mana.attributeChoice.includes(
        characterClass.magicPaths?.[
          classChoices[classId]?.magicPath as ArcanistPath
        ] as AttributeId,
      )
    ) {
      throw new Error(
        `Escolha um atributo-chave válido para a classe ${characterClass.name}.`,
      );
    }

    if (manaAttributeId) {
      manaBonusAttributes.add(manaAttributeId);
    }

    if (characterClass.firstLevelManaBonus?.attribute) {
      manaBonusAttributes.add(characterClass.firstLevelManaBonus.attribute);
    }

    maximumMana +=
      (characterClass.mana.perLevel + (race?.traits?.manaPerLevel || 0)) *
      level;
  }

  maximumMana += [...manaBonusAttributes].reduce(
    (total, attributeId) => total + (attributes?.[attributeId] || 0),
    0,
  );

  // Sangue Élfico do meio-elfo: +1 PM a cada nível ímpar (incluindo o 1º).
  maximumMana +=
    (race?.traits?.manaPerOddLevel || 0) * Math.ceil(characterLevel / 2);

  const hasVitality = generalPowerIds.includes("vitalidade");
  const hasIronWill = generalPowerIds.includes("vontade-de-ferro");
  const hasDodge = generalPowerIds.includes("esquiva");
  const hasKeenSenses = generalPowerIds.includes("sentidos-agucados");

  return {
    characterLevel,
    classLevels: { ...classLevels },
    maximumHitPoints:
      maximumHitPoints +
      (hasVitality ? characterLevel : 0) +
      additionalHitPoints +
      (race?.traits?.addAttributeToHitPoints
        ? attributes?.[race.traits.addAttributeToHitPoints] || 0
        : 0),
    maximumMana:
      maximumMana +
      additionalMana +
      (hasIronWill ? Math.floor(characterLevel / 2) : 0),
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
        classLevels,
        wearingHeavyArmor,
        immobile,
        maxDexterityInHeavyArmor,
      }) +
      getBuccaneerDefenseBonus(classLevels.buccaneer || 0, {
        wearingHeavyArmor,
        immobile,
      }) +
      getLoinclothDefenseBonus(classLevels["stone-axe"], {
        constitution: attributes?.constitution,
        wearingArmor,
      }) +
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
    skillTrainingBonus: getSkillTrainingBonus(characterLevel),
    halfLevel: getSkillLevelBonus(characterLevel),
  };
}

type ClassProgressionEntry = {
  classId: string;
  classLevel: number;
  levels: { level: number; features: string[]; classPowerChoice: boolean }[];
};

export function getCharacterClassProgression(classLevels: ClassLevels = {}) {
  const progression: ClassProgressionEntry[] = [];

  for (const [classId, classLevel] of Object.entries(classLevels)) {
    if (!Number.isInteger(classLevel) || classLevel < 0 || classLevel > 20) {
      throw new Error("O nível de cada classe deve estar entre 0 e 20.");
    }

    if (classLevel === 0) {
      continue;
    }

    const classFeatures: ClassProgressionEntry["levels"] = [];

    for (let level = 1; level <= classLevel; level++) {
      const benefits = getClassLevelFeatures(classId, level);

      classFeatures.push({
        level,
        features: benefits.features,
        classPowerChoice: benefits.classPowerChoice,
      });
    }

    progression.push({ classId, classLevel, levels: classFeatures });
  }

  const characterLevel = progression.reduce(
    (total, entry) => total + entry.classLevel,
    0,
  );

  if (characterLevel < 1 || characterLevel > 20) {
    throw new Error("A soma dos níveis de classe deve estar entre 1 e 20.");
  }

  const classFeatures = progression.flatMap((entry) =>
    entry.levels.flatMap(({ features }) => features),
  );
  const spellCircles = (
    classFeatures
      .map((feature) => feature.match(/^spells-circle-(\d+)$/))
      .filter(Boolean) as RegExpMatchArray[]
  ).map(([, circle]) => Number(circle));

  return {
    characterLevel,
    classes: progression,
    classFeatures: [...new Set(classFeatures)],
    maximumSpellCircle: spellCircles.length ? Math.max(...spellCircles) : 0,
    classPowerChoices: progression.reduce(
      (total, entry) =>
        total +
        entry.levels.filter(({ classPowerChoice }) => classPowerChoice).length,
      0,
    ),
  };
}
