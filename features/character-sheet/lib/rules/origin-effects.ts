import { specialOrigins } from "@/features/character-sheet/lib/rules/data/special-origins.ts";
import { classFeatureDescriptions } from "@/features/character-sheet/lib/rules/data/class-feature-descriptions.ts";
import { classProgressions } from "@/features/character-sheet/lib/rules/data/class-progressions.ts";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";
import {
  generalPowers,
  type Power,
} from "@/features/character-sheet/lib/rules/data/general-powers.ts";
import type {
  AttributeId,
  AttributeModifiers,
  Attributes,
} from "@/features/character-sheet/lib/rules/data/attributes.ts";
import type { OriginEffects } from "@/features/character-sheet/lib/rules/data/origins.ts";
import { races } from "@/features/character-sheet/lib/rules/data/races.ts";
import type { Weapon } from "@/features/character-sheet/lib/rules/data/weapons.ts";
import type { RequirementCharacter } from "./choices.ts";
import type { DraftEquipment, OriginSelections } from "./creation-draft.ts";
import { isWeaponProficient, type Proficiencies } from "./proficiency.ts";
import { grantedPowerEffects } from "@/features/character-sheet/lib/rules/data/granted-power-effects.ts";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.ts";
import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.ts";
import { ATTRIBUTE_IDS } from "./constants.ts";
import { MUSIC_POWER_OPTIONS } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/origins.ts";
import {
  canBorrowClassPower,
  parseClassPowerRef,
  type getRacePowerEffects,
} from "./race-powers.ts";
import { evaluateClassPowerRequirements } from "./class-powers.ts";

// Origens regionais (Atlas de Arton): o motor aplica os efeitos numéricos de
// cada origem e valida as escolhas extras que ela exige. O restante do
// benefício fica descrito na ficha.

const regionalOriginsById = Object.freeze(
  Object.fromEntries(specialOrigins.map((entry) => [entry.id, entry])),
);

type BorrowedClassPower = NonNullable<ReturnType<typeof parseClassPowerRef>>;

export type WeaponAttackBonus = {
  attack?: number;
  threat?: number;
  weapons?: string[];
  onlyIfProficient?: boolean;
  label: string;
};

// Efeitos somados de origem, poderes concedidos, herança e idade.
export type EffectTotals = {
  attributeBonus: Record<string, number>;
  defenseBonus: number;
  additionalMana: number;
  movement: number;
  hitPoints: number;
  hitPointsPerLevel: number;
  manaFromCharisma: boolean;
  skillBonuses: Record<string, number>;
  skillAttributes: Record<string, AttributeId>;
  untrainedSkills: string[];
  proficiencies: string[];
  borrowedClassPowers: BorrowedClassPower[];
  resistances: Record<string, number>;
  damageReductionByType: Record<string, number>;
  weaponProficiencies: string[];
  weaponDamageBonuses: NonNullable<OriginEffects["weaponDamageBonuses"]>;
  weaponConditionals: NonNullable<OriginEffects["weaponConditionals"]>;
  whenNoHeavyArmor: { damageReduction: number; weaponDamage: number };
  unarmedDamage: number;
  shieldDefenseIfProficient: number;
  hasDarkvisionFromRace: boolean;
  grantsDarkvision: boolean;
  immunities: string[];
  weaponAttackBonuses: WeaponAttackBonus[];
  loadAttribute: AttributeId | null;
  darkvisionFromPower: boolean;
  loadCapacityBonus: number;
};

export const TATTOO_OPTIONS = Object.freeze([
  { id: "defense", name: "+1 na Defesa" },
  { id: "spellResistance", name: "Resistência a magia +2" },
  { id: "spell", name: "Lançar uma magia de 1º círculo (Sabedoria)" },
]);

export const OUTSIDER_MODES = Object.freeze([
  { id: "ability", name: "Habilidade (você lança a magia)" },
  { id: "technology", name: "Tecnologia (item que deve ser empunhado)" },
]);

export const OUTSIDER_NATURES = Object.freeze([
  { id: "magic", name: "Efeito mágico" },
  { id: "mundane", name: "Efeito mundano" },
]);

// Magias de 1º círculo que as origens permitem escolher.
export function getOriginSpellOptions(choice?: string) {
  return spells.filter(
    ({ circle, type }) =>
      circle === 1 && (choice === "arcaneSpell" ? type === "arcane" : true),
  );
}

function circleOneSpell(
  spellId: string | undefined,
  { arcaneOnly = false } = {},
) {
  return spells.find(
    ({ id, circle, type }) =>
      id === spellId && circle === 1 && (!arcaneOnly || type === "arcane"),
  );
}

// Perícias que a origem treina, já com as trocas permitidas quando o
// personagem já é treinado na perícia por outra fonte.
export function getOriginSkills(
  originId: string,
  selections: OriginSelections = {},
) {
  const origin = regionalOriginsById[originId];

  if (!origin) {
    return [];
  }

  const replacements = selections.skillReplacements || {};

  return origin.skills.map((skillId) => replacements[skillId] || skillId);
}

// Poderes que a origem registra no personagem: o benefício, os poderes
// concedidos e o poder geral escolhido (Cosmopolita).
export function getExpectedOriginPowers(
  originId: string,
  selections: OriginSelections = {},
) {
  const origin = regionalOriginsById[originId];

  if (!origin) {
    return [];
  }

  return [
    origin.id,
    // Toda origem deste catálogo tem `effects`.
    ...(origin.effects!.grantedPowers || []),
    ...(origin.choice === "generalPower" && selections.generalPower
      ? [selections.generalPower]
      : []),
  ];
}

// Estado inicial ao escolher a origem (perícias, poderes e Ofício fixos).
export function getRegionalOriginDefaults(originId: string) {
  const origin = regionalOriginsById[originId];

  if (!origin) {
    return null;
  }

  return {
    originSkills: getOriginSkills(originId),
    originPowers: getExpectedOriginPowers(originId),
    originSpecialSelections: origin.specializations?.length
      ? { craftSpecialization: origin.specializations[0] }
      : {},
  };
}

const sumInto = (
  target: Record<string, number>,
  source: Partial<Record<string, number>> = {},
) => {
  for (const [key, value] of Object.entries(source)) {
    target[key] = (target[key] || 0) + value!;
  }
};

// Efeitos numéricos da origem regional, no mesmo formato dos efeitos de raça.
// `selections` são as escolhas extras (`originSpecialSelections`).
export function getOriginEffects(
  originId?: string | null,
  selections: OriginSelections = {},
  {
    trainedSkills = [],
    raceId = null,
  }: { trainedSkills?: string[]; raceId?: string | null } = {},
): EffectTotals {
  const result: EffectTotals = {
    attributeBonus: {},
    defenseBonus: 0,
    additionalMana: 0,
    movement: 0,
    hitPoints: 0,
    hitPointsPerLevel: 0,
    manaFromCharisma: false,
    skillBonuses: {},
    skillAttributes: {},
    untrainedSkills: [],
    proficiencies: [],
    borrowedClassPowers: [],
    resistances: {},
    damageReductionByType: {},
    weaponProficiencies: [],
    weaponDamageBonuses: [],
    weaponConditionals: [],
    whenNoHeavyArmor: { damageReduction: 0, weaponDamage: 0 },
    unarmedDamage: 0,
    shieldDefenseIfProficient: 0,
    hasDarkvisionFromRace: false,
    grantsDarkvision: false,
    immunities: [],
    weaponAttackBonuses: [],
    loadAttribute: null,
    darkvisionFromPower: false,
    loadCapacityBonus: 0,
  };
  const origin = regionalOriginsById[originId!];

  if (!origin) {
    return result;
  }

  const effects = origin.effects!;

  sumInto(result.attributeBonus, effects.attributeBonus);
  sumInto(result.skillBonuses, effects.skillBonuses);
  result.defenseBonus += effects.defenseBonus || 0;
  result.additionalMana += effects.additionalMana || 0;
  result.movement += effects.movement || 0;
  result.loadCapacityBonus += effects.loadCapacityBonus || 0;
  result.hitPoints += effects.hitPoints || 0;
  result.hitPointsPerLevel += effects.hitPointsPerLevel || 0;
  result.manaFromCharisma = Boolean(effects.manaFromCharisma);
  Object.assign(result.skillAttributes, effects.skillAttributes);
  result.untrainedSkills.push(...(effects.untrainedSkills || []));
  result.proficiencies.push(...(effects.proficiencies || []));

  for (const [skillId, bonus] of Object.entries(
    effects.trainedSkillBonuses || {},
  )) {
    if (trainedSkills.includes(skillId)) {
      result.skillBonuses[skillId] =
        (result.skillBonuses[skillId] || 0) + bonus;
    }
  }

  sumInto(result.resistances, effects.resistances);
  sumInto(result.damageReductionByType, effects.damageReductionByType);
  result.weaponProficiencies.push(...(effects.weaponProficiencies || []));
  result.weaponDamageBonuses.push(...(effects.weaponDamageBonuses || []));
  result.weaponConditionals.push(...(effects.weaponConditionals || []));
  result.whenNoHeavyArmor = {
    damageReduction: effects.whenNoHeavyArmor?.damageReduction || 0,
    weaponDamage: effects.whenNoHeavyArmor?.weaponDamage || 0,
  };
  result.unarmedDamage = effects.unarmedDamage || 0;
  result.shieldDefenseIfProficient = effects.shieldDefenseIfProficient || 0;

  // Visão no escuro, ou +2 em Percepção para quem já a possui pela raça.
  if (effects.darkvisionOrPerception) {
    result.hasDarkvisionFromRace = Boolean(races[raceId!]?.traits?.darkvision);

    result.grantsDarkvision = !result.hasDarkvisionFromRace;

    if (result.hasDarkvisionFromRace) {
      result.skillBonuses.perception =
        (result.skillBonuses.perception || 0) + effects.darkvisionOrPerception;
    }
  }

  if (origin.choice === "attribute" && selections.attribute) {
    result.attributeBonus[selections.attribute] =
      (result.attributeBonus[selections.attribute] || 0) + 1;
  }

  // Duplo Feérico copiando Magias: aprende uma magia e recebe +1 PM.
  if (
    origin.choice === "classFeature" &&
    String(selections.featureId || "").endsWith("spellcasting")
  ) {
    result.additionalMana += 1;
  }

  // Espião: usa Carisma como atributo-chave da perícia escolhida.
  if (origin.choice === "skillAttribute" && selections.skill) {
    result.skillAttributes[selections.skill] = "charisma";
  }

  if (origin.choice === "tattoo" && selections.tattoo === "defense") {
    result.defenseBonus += 1;
  }

  if (origin.choice === "tattoo" && selections.tattoo === "spellResistance") {
    result.resistances.magic = (result.resistances.magic || 0) + 2;
  }

  // Futura Lenda e Cosmopolita (poder de classe no lugar do poder geral).
  if (
    origin.choice === "classPower" ||
    (origin.choice === "generalPower" && selections.classPower)
  ) {
    const ref = parseClassPowerRef(selections.classPower);

    if (ref) {
      result.borrowedClassPowers.push(ref);
    }
  }

  return result;
}

// Bônus de atributo da origem (+1 em um atributo).
export function applyOriginAttributeBonus(
  attributes: Attributes,
  originId: string,
  selections?: OriginSelections,
): Attributes {
  const bonus = getOriginEffects(originId, selections).attributeBonus;

  if (Object.keys(bonus).length === 0) {
    return attributes;
  }

  const result: Record<string, number> = { ...attributes };

  for (const [attribute, value] of Object.entries(bonus)) {
    result[attribute] = (result[attribute] || 0) + value;
  }

  return result as Attributes;
}

// Bônus que dependem de nível, atributo ou armadura.
export function getOriginDynamicBonuses(
  effects: Pick<
    EffectTotals,
    "manaFromCharisma" | "hitPoints" | "hitPointsPerLevel"
  >,
  {
    attributes = {},
    level = 1,
    wearingHeavyArmor = false,
  }: {
    attributes?: AttributeModifiers;
    level?: number;
    wearingHeavyArmor?: boolean;
  } = {},
) {
  return {
    additionalMana:
      effects.manaFromCharisma && !wearingHeavyArmor
        ? Math.min(Math.max(0, attributes.charisma || 0), level)
        : 0,
    additionalHitPoints:
      effects.hitPoints + effects.hitPointsPerLevel * Math.max(1, level),
  };
}

/**
 * Soma os efeitos da origem aos efeitos de raça (mesmo formato de
 * `getRacePowerEffects`), para que todo o motor use um só objeto.
 */
export function mergeOriginEffects(
  raceEffects: ReturnType<typeof getRacePowerEffects> & {
    loadCapacityBonus?: number;
  },
  originEffects: EffectTotals,
) {
  const skillBonuses = { ...raceEffects.skillBonuses };

  sumInto(skillBonuses, originEffects.skillBonuses);

  return {
    ...raceEffects,
    defenseBonus: raceEffects.defenseBonus + originEffects.defenseBonus,
    additionalMana: raceEffects.additionalMana + originEffects.additionalMana,
    skillBonuses,
    loadAttribute: raceEffects.loadAttribute || originEffects.loadAttribute,
    originMovement: originEffects.movement,
    loadCapacityBonus:
      (raceEffects.loadCapacityBonus || 0) +
      (originEffects.loadCapacityBonus || 0),
    originSkillAttributes: originEffects.skillAttributes,
    untrainedSkills: originEffects.untrainedSkills,
    originProficiencies: originEffects.proficiencies,
    originCombat: originEffects,
    borrowedClassPowers: [
      ...raceEffects.borrowedClassPowers,
      ...originEffects.borrowedClassPowers,
    ],
  };
}

/**
 * Efeitos numéricos dos poderes concedidos escolhidos, no formato de
 * `getOriginEffects` (ver `granted-power-effects.ts`).
 */
export function getGrantedPowerEffects(
  powerIds: string[] = [],
  {
    level = 1,
    attributes = {},
  }: { level?: number; attributes?: AttributeModifiers } = {},
) {
  const result = getOriginEffects(null);

  for (const id of powerIds) {
    const effect = grantedPowerEffects[id];

    if (!effect) {
      continue;
    }

    sumInto(result.skillBonuses, effect.skillBonuses);
    sumInto(result.resistances, effect.resistances);
    sumInto(result.damageReductionByType, effect.damageReductionByType);
    result.defenseBonus += effect.defenseBonus || 0;
    result.additionalMana +=
      (effect.manaPerTwoLevels || 0) * Math.ceil(Math.max(1, level) / 2);
    result.unarmedDamage += effect.unarmedDamage || 0;
    result.immunities.push(...(effect.immunities || []));
    result.weaponDamageBonuses.push(...(effect.weaponDamageBonuses || []));
    result.weaponAttackBonuses.push(...(effect.weaponAttackBonuses || []));
    result.weaponProficiencies.push(...(effect.weaponProficiencies || []));
    result.darkvisionFromPower ||= Boolean(effect.darkvision);

    for (const [skillId, attributeId] of Object.entries(
      effect.skillBonusFromAttribute || {},
    )) {
      result.skillBonuses[skillId] =
        (result.skillBonuses[skillId] || 0) +
        Math.max(0, attributes[attributeId] || 0);
    }

    // Troca de atributo: só vale quando é melhor que o padrão da perícia.
    for (const [skillId, attributeId] of Object.entries(
      effect.skillAttributes || {},
    )) {
      const current = skills[skillId]?.attribute;

      if (
        ATTRIBUTE_IDS.includes(attributeId) &&
        (attributes[attributeId] || 0) > (attributes[current!] || 0)
      ) {
        result.skillAttributes[skillId] = attributeId;
      }
    }

    if (
      effect.loadAttribute &&
      (attributes[effect.loadAttribute] || 0) > (attributes.strength || 0)
    ) {
      result.loadAttribute = effect.loadAttribute;
    }
  }

  return result;
}

/** Soma dois conjuntos de efeitos no formato de `getOriginEffects`. */
export function combineOriginEffects(
  base: EffectTotals,
  extra: EffectTotals,
): EffectTotals {
  const sum = (a: Record<string, number> = {}, b = {}) => {
    const merged = { ...a };

    sumInto(merged, b);
    return merged;
  };

  return {
    ...base,
    defenseBonus: base.defenseBonus + extra.defenseBonus,
    additionalMana: base.additionalMana + extra.additionalMana,
    skillBonuses: sum(base.skillBonuses, extra.skillBonuses),
    skillAttributes: { ...base.skillAttributes, ...extra.skillAttributes },
    resistances: sum(base.resistances, extra.resistances),
    damageReductionByType: sum(
      base.damageReductionByType,
      extra.damageReductionByType,
    ),
    movement: base.movement + (extra.movement || 0),
    hitPoints: base.hitPoints + (extra.hitPoints || 0),
    hitPointsPerLevel: base.hitPointsPerLevel + (extra.hitPointsPerLevel || 0),
    loadCapacityBonus:
      (base.loadCapacityBonus || 0) + (extra.loadCapacityBonus || 0),
    proficiencies: [
      ...new Set([...base.proficiencies, ...(extra.proficiencies || [])]),
    ],
    weaponProficiencies: [
      ...new Set([...base.weaponProficiencies, ...extra.weaponProficiencies]),
    ],
    weaponDamageBonuses: [
      ...base.weaponDamageBonuses,
      ...extra.weaponDamageBonuses,
    ],
    weaponAttackBonuses: [
      ...(base.weaponAttackBonuses || []),
      ...(extra.weaponAttackBonuses || []),
    ],
    unarmedDamage: base.unarmedDamage + extra.unarmedDamage,
    immunities: [...(base.immunities || []), ...(extra.immunities || [])],
    loadAttribute: base.loadAttribute || extra.loadAttribute,
    darkvisionFromPower: base.darkvisionFromPower || extra.darkvisionFromPower,
  };
}

export function getClassFeatureName(classId: string, featureId: string) {
  return (
    classFeatureDescriptions[`${classId}:${featureId}`]?.name ||
    classFeatureDescriptions[featureId]?.name ||
    featureId
  );
}

// Habilidades de 1º nível que o Duplo Feérico pode copiar de outra classe.
export function getFirstLevelFeatures(classId: string) {
  return (classProgressions[classId]?.featuresByLevel?.[1] || []).map((id) => ({
    id,
    name: getClassFeatureName(classId, id),
  }));
}

type OriginChoiceContext = {
  classId?: string;
  // Atributos, perícias e poderes para conferir pré-requisitos.
  character?: RequirementCharacter;
  // Perícias treinadas por outras fontes.
  trainedElsewhere?: string[];
  // Confere os requisitos de um poder geral.
  isGeneralPowerEligible?: (power: Power) => boolean;
};

// Valida as escolhas extras de uma origem regional e devolve as mensagens de
// erro.
export function validateOriginChoices(
  originId: string,
  selections: OriginSelections = {},
  {
    classId,
    character = {},
    trainedElsewhere = [],
    isGeneralPowerEligible = () => true,
  }: OriginChoiceContext = {},
): string[] {
  const origin = regionalOriginsById[originId];

  if (!origin) {
    return ["Origem regional não encontrada."];
  }

  const errors: string[] = [];

  // Trocas de perícia: só quando a perícia da origem já é treinada por outra
  // fonte, e por outra perícia de classe.
  const replacements = selections.skillReplacements || {};
  const classSkillPool = new Set([
    ...(classes[classId!]?.trainedSkills?.fixed || []),
    ...(classes[classId!]?.trainedSkills?.chooseFrom || []),
  ]);

  for (const [fixed, replacement] of Object.entries(replacements)) {
    if (!origin.skills.includes(fixed)) {
      errors.push("A troca de perícia não corresponde à origem escolhida.");
    } else if (!trainedElsewhere.includes(fixed)) {
      errors.push(
        `${skills[fixed]?.name || fixed} só pode ser trocada se você já for treinado nela por outra fonte.`,
      );
    } else if (!skills[replacement] || replacement === fixed) {
      errors.push("Escolha uma perícia válida para substituir a da origem.");
    } else if (classId && !classSkillPool.has(replacement)) {
      errors.push("A perícia substituta deve ser uma perícia de classe.");
    }
  }

  const validateBorrowedClassPower = (
    value: string | undefined,
    missingMessage = "Escolha um poder da sua classe.",
  ) => {
    const ref = parseClassPowerRef(value);

    if (!ref || ref.classId !== classId) {
      return [missingMessage];
    }
    if (!canBorrowClassPower(ref.power)) {
      return [
        `${ref.power.name} exige escolhas extras e não pode ser escolhido aqui.`,
      ];
    }
    if (
      !evaluateClassPowerRequirements(ref.classId, ref.power, {
        ...character,
        classLevels: { ...character.classLevels, [ref.classId]: 20 },
      }).eligible
    ) {
      return [`Pré-requisitos não atendidos para ${ref.power.name}.`];
    }

    return [];
  };

  switch (origin.choice) {
    case "attribute":
      if (
        !(ATTRIBUTE_IDS as readonly string[]).includes(selections.attribute!)
      ) {
        errors.push("Escolha o atributo que recebe +1.");
      }
      break;

    case "generalPower": {
      // Cosmopolita: um poder geral ou um poder de uma classe em que o
      // personagem tenha pelo menos 2 níveis (conferido na progressão).
      if (selections.classPower) {
        if (selections.generalPower) {
          errors.push("Escolha apenas um poder: geral ou de classe.");
        } else {
          errors.push(...validateBorrowedClassPower(selections.classPower));
        }
        break;
      }

      if (selections.powerKind === "class") {
        errors.push("Escolha o poder de classe do Cosmopolita.");
        break;
      }

      const power = generalPowers[selections.generalPower!];

      if (!power) {
        errors.push("Escolha o poder geral do Cosmopolita.");
      } else if (!isGeneralPowerEligible(power)) {
        errors.push(`Pré-requisitos não atendidos para ${power.name}.`);
      }
      break;
    }

    case "combatOrTormentaPower":
      if (!selections.combatPower && !selections.tormentaPower) {
        errors.push("Escolha um poder de combate ou da Tormenta.");
      } else if (selections.combatPower && selections.tormentaPower) {
        errors.push("Escolha apenas um poder: de combate ou da Tormenta.");
      }
      break;

    case "classPower":
      errors.push(
        ...validateBorrowedClassPower(
          selections.classPower,
          "Escolha um poder da sua classe para Futura Lenda.",
        ),
      );
      break;

    case "classFeature": {
      const features = getFirstLevelFeatures(selections.featureClassId!);

      if (
        !classes[selections.featureClassId!] ||
        selections.featureClassId === classId
      ) {
        errors.push(
          "Escolha uma classe diferente da sua para o Duplo Feérico.",
        );
      } else if (!features.some(({ id }) => id === selections.featureId)) {
        errors.push("Escolha uma habilidade de 1º nível dessa classe.");
      } else if (
        // `featureId` está na lista conferida na condição anterior.
        selections.featureId!.endsWith("spellcasting") &&
        !circleOneSpell(selections.spellId)
      ) {
        errors.push(
          "Escolha a magia de 1º círculo que o Duplo Feérico aprende.",
        );
      }
      break;
    }

    case "arcaneSpell":
      if (!circleOneSpell(selections.spellId, { arcaneOnly: true })) {
        errors.push("Escolha uma magia arcana de 1º círculo.");
      }
      break;

    case "outsider":
      if (!circleOneSpell(selections.spellId)) {
        errors.push("Escolha uma magia de 1º círculo.");
      }
      if (
        !(ATTRIBUTE_IDS as readonly string[]).includes(selections.attribute!)
      ) {
        errors.push("Escolha o atributo-chave da magia.");
      }
      if (!OUTSIDER_MODES.some(({ id }) => id === selections.mode)) {
        errors.push("Escolha se é uma habilidade ou uma tecnologia.");
      }
      if (!OUTSIDER_NATURES.some(({ id }) => id === selections.nature)) {
        errors.push("Escolha se o efeito é mágico ou mundano.");
      }
      break;

    case "skillAttribute":
      if (
        !skills[selections.skill!] ||
        ["fight", "aim"].includes(selections.skill!)
      ) {
        errors.push(
          "Escolha a perícia (exceto Luta ou Pontaria) que usará Carisma.",
        );
      }
      break;

    case "musicPower":
      if (!MUSIC_POWER_OPTIONS.some(({ id }) => id === selections.musicPower)) {
        errors.push("Escolha o poder de Música do Menestrel.");
      }
      break;

    case "tattoo":
      if (!TATTOO_OPTIONS.some(({ id }) => id === selections.tattoo)) {
        errors.push("Escolha o benefício da tatuagem mística.");
      } else if (
        selections.tattoo === "spell" &&
        !circleOneSpell(selections.spellId)
      ) {
        errors.push("Escolha a magia de 1º círculo da tatuagem.");
      }
      break;

    default:
      break;
  }

  return errors;
}

// Linhas de texto com o que o jogador escolheu (ficha e resumo).
export function describeOriginChoices(
  originId: string,
  selections: OriginSelections = {},
  labels: { attributes?: Readonly<Record<string, string>> } = {},
) {
  const origin = regionalOriginsById[originId];

  if (!origin) {
    return [];
  }

  const spellName = (id?: string) =>
    spells.find((spell) => spell.id === id)?.name || id;
  const lines: string[] = [];

  switch (origin.choice) {
    case "attribute":
      lines.push(
        `+1 em ${labels.attributes?.[selections.attribute!] || selections.attribute}`,
      );
      break;
    case "generalPower": {
      const ref = selections.classPower
        ? parseClassPowerRef(selections.classPower)
        : null;

      lines.push(
        ref
          ? `Poder de classe: ${ref.power.name}`
          : `Poder: ${generalPowers[selections.generalPower!]?.name || selections.generalPower}`,
      );
      break;
    }
    case "classPower": {
      const ref = parseClassPowerRef(selections.classPower);
      lines.push(`Poder de classe: ${ref?.power.name || "—"}`);
      break;
    }
    case "classFeature":
      lines.push(
        `Habilidade de ${classes[selections.featureClassId!]?.name || "—"}: ${getClassFeatureName(selections.featureClassId!, selections.featureId!)}${selections.spellId ? ` (${spellName(selections.spellId)})` : ""}`,
      );
      break;
    case "arcaneSpell":
      lines.push(`Magia: ${spellName(selections.spellId)} (Inteligência)`);
      break;
    case "outsider":
      lines.push(
        `Magia: ${spellName(selections.spellId)} (${labels.attributes?.[selections.attribute!] || selections.attribute})`,
        `${OUTSIDER_MODES.find(({ id }) => id === selections.mode)?.name || ""}; ${OUTSIDER_NATURES.find(({ id }) => id === selections.nature)?.name || ""}`,
      );
      break;
    case "skillAttribute":
      lines.push(
        `Carisma como atributo-chave de ${skills[selections.skill!]?.name || "—"}`,
      );
      break;
    case "musicPower":
      lines.push(
        `Poder de Música: ${MUSIC_POWER_OPTIONS.find(({ id }) => id === selections.musicPower)?.name || "—"}`,
      );
      break;
    case "tattoo":
      lines.push(
        `Tatuagem: ${TATTOO_OPTIONS.find(({ id }) => id === selections.tattoo)?.name || "—"}${selections.tattoo === "spell" ? ` (${spellName(selections.spellId)})` : ""}`,
      );
      break;
    default:
      break;
  }

  for (const spellId of origin.grantedSpells || []) {
    lines.push(`Magia: ${spellName(spellId)}`);
  }

  return lines;
}

const WEAPON_PROFICIENCY_CATEGORY: Readonly<Record<string, string>> =
  Object.freeze({
    simple: "simple-weapons",
    martial: "martial-weapons",
    firearms: "firearms",
  });

// Proficiência por categoria (a da classe); armas exóticas só entram por
// proficiência específica.
function hasClassWeaponProficiency(
  weapon: Weapon,
  classProficiencies: string[] = [],
) {
  const category = WEAPON_PROFICIENCY_CATEGORY[weapon.proficiency];

  return (
    Boolean(category) &&
    (category === "simple-weapons" || classProficiencies.includes(category!))
  );
}

const hasEquipped = (
  equipment: Partial<DraftEquipment> = {},
  weaponId: string,
  shieldId?: string,
) =>
  (equipment.items || []).some(
    ({ type, id }) => type === "weapon" && id === weaponId,
  ) &&
  (!shieldId || equipment.shieldId === shieldId);

/**
 * Bônus de Defesa condicionais ao equipamento: Legionário (gládio + escudo
 * pesado) e Andarilho Ubaneri (escudo, se a classe já tinha a proficiência).
 */
export function getOriginConditionalDefense(
  originEffects: Pick<
    EffectTotals,
    "weaponConditionals" | "shieldDefenseIfProficient"
  > | null,
  {
    equipment = {},
    classProficiencies = [],
  }: {
    equipment?: Partial<DraftEquipment>;
    classProficiencies?: string[];
  } = {},
) {
  if (!originEffects) {
    return 0;
  }

  let bonus = 0;

  for (const rule of originEffects.weaponConditionals || []) {
    if (rule.defense && hasEquipped(equipment, rule.weapon, rule.withShield)) {
      bonus += rule.defense;
    }
  }

  if (
    originEffects.shieldDefenseIfProficient &&
    equipment.shieldId &&
    classProficiencies.includes("shields")
  ) {
    bonus += originEffects.shieldDefenseIfProficient;
  }

  return bonus;
}

/**
 * Resistências e redução de dano da origem, já considerando a armadura.
 * `resistances`: bônus em testes de resistência por alvo.
 */
export function getOriginDefenseTraits(
  originEffects: EffectTotals | null,
  { wearingHeavyArmor = false } = {},
) {
  if (!originEffects) {
    return { resistances: {}, damageReduction: 0, damageReductionByType: {} };
  }

  return {
    resistances: { ...originEffects.resistances },
    damageReduction: wearingHeavyArmor
      ? 0
      : originEffects.whenNoHeavyArmor.damageReduction,
    damageReductionByType: { ...originEffects.damageReductionByType },
  };
}

/**
 * Bônus de uma arma específica vindos da origem. Retorna números a somar
 * (`damage`, `attack`, `threat`) e frases curtas para a ficha.
 */
export function getOriginWeaponBonuses(
  originEffects: EffectTotals | null,
  weapon: Weapon | null | undefined,
  {
    equipment = {},
    classProficiencies = [],
    // Proficiências que o personagem já tinha sem a origem (de
    // `collectProficiencies`); quando ausentes, vale só a categoria da classe.
    alreadyProficient = null,
    wearingHeavyArmor = false,
  }: {
    equipment?: Partial<DraftEquipment>;
    classProficiencies?: string[];
    alreadyProficient?: Proficiencies | null;
    wearingHeavyArmor?: boolean;
  } = {},
) {
  const result = {
    damage: 0,
    attack: 0,
    threat: 0,
    lines: [] as string[],
  };

  if (!originEffects || !weapon) {
    return result;
  }

  if (originEffects.weaponProficiencies.includes(weapon.id)) {
    result.lines.push("Proficiência da origem.");
  }

  for (const rule of originEffects.weaponDamageBonuses) {
    if (rule.weapons && !rule.weapons.includes(weapon.id)) {
      continue;
    }
    if (rule.damageTypes && !rule.damageTypes.includes(weapon.damageType!)) {
      continue;
    }
    if (
      rule.onlyIfProficient &&
      !(alreadyProficient
        ? isWeaponProficient(weapon, alreadyProficient)
        : hasClassWeaponProficiency(weapon, classProficiencies))
    ) {
      continue;
    }
    result.damage += rule.bonus;
  }

  const savage = originEffects.whenNoHeavyArmor.weaponDamage;

  if (savage && !wearingHeavyArmor) {
    result.damage += savage;
  }

  for (const rule of originEffects.weaponConditionals) {
    if (
      rule.weapon !== weapon.id ||
      !hasEquipped(equipment, rule.weapon, rule.withShield)
    ) {
      continue;
    }
    result.attack += rule.attack || 0;
    result.threat += rule.threat || 0;
  }

  let grantedAttack = 0;
  let grantedThreat = 0;

  for (const rule of originEffects.weaponAttackBonuses || []) {
    if (rule.weapons && !rule.weapons.includes(weapon.id)) {
      continue;
    }
    if (
      rule.onlyIfProficient &&
      !(alreadyProficient
        ? isWeaponProficient(weapon, alreadyProficient)
        : hasClassWeaponProficiency(weapon, classProficiencies))
    ) {
      continue;
    }
    grantedAttack += rule.attack || 0;
    grantedThreat += rule.threat || 0;
  }

  result.attack += grantedAttack;
  result.threat += grantedThreat;

  if (result.damage) {
    result.lines.push(`Dano +${result.damage} (origem).`);
  }
  const shieldAttack = result.attack - grantedAttack;
  const shieldThreat = result.threat - grantedThreat;

  if (shieldAttack) {
    result.lines.push(`Ataque +${shieldAttack} (origem, com escudo pesado).`);
  }
  if (shieldThreat) {
    result.lines.push(
      `Margem de ameaça +${shieldThreat} (origem, com escudo pesado).`,
    );
  }
  if (grantedAttack) {
    result.lines.push(`Ataque +${grantedAttack} (poder concedido).`);
  }
  if (grantedThreat) {
    result.lines.push(`Margem de ameaça +${grantedThreat} (poder concedido).`);
  }

  return result;
}
