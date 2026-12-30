import {
  racePowers,
  type RacePower,
} from "@/features/character-sheet/lib/rules/data/race-powers.ts";
import {
  arcanistFamiliarOptions,
  classPowers,
  type ClassPower,
} from "@/features/character-sheet/lib/rules/data/class-powers/index.ts";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";
import {
  races,
  resolveRaceVariant,
  type RaceSelections,
} from "@/features/character-sheet/lib/rules/data/races.ts";
import {
  evaluateClassPowerRequirements,
  type ClassPowerCharacter,
} from "./class-powers.ts";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.ts";
import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.ts";
import type { AttributeId } from "@/features/character-sheet/lib/rules/data/attributes.ts";
import type { SkillBonuses } from "@/features/character-sheet/lib/rules/data/skills.ts";
import type { ArcanistPath } from "./constants.ts";
import type { Flight } from "./calculations.ts";
import type { DraftEquipment } from "./creation-draft.ts";
import type {
  ClassChoicesById,
  ClassLevels,
  OwnedPower,
  PowerChoiceOptions,
} from "./progression.ts";

// Poderes de raça escolhidos por opção (maravilhas mecânicas, bênçãos de
// Kallyadranoch, talentos do bando). Na criação saem de `raceSelections`; nos
// níveis seguintes entram no lugar de um poder de classe, uma vez por patamar.

export const RACE_POWER_TIERS = Object.freeze([
  { id: "beginner", fromLevel: 1, toLevel: 4 },
  { id: "veteran", fromLevel: 5, toLevel: 10 },
  { id: "champion", fromLevel: 11, toLevel: 16 },
  { id: "legend", fromLevel: 17, toLevel: 20 },
]);

export const getRacePowerTier = (level: number) =>
  RACE_POWER_TIERS.find(
    ({ fromLevel, toLevel }) => level >= fromLevel && level <= toLevel,
  )?.id;

export function getRaceTierChoiceId(raceId: string) {
  return races[raceId]?.tierPowerChoice || null;
}

// Poderes que a raça oferece (ids), na ordem do catálogo da raça.
export function getRacePowerPool(raceId: string) {
  const choiceId = getRaceTierChoiceId(raceId);
  return choiceId
    ? (races[raceId]!.choices![choiceId] as readonly string[])
    : [];
}

function toList(value: string | string[] | undefined) {
  if (Array.isArray(value)) {
    return value.filter(Boolean);
  }
  return value ? [value] : [];
}

// Poderes de raça escolhidos na criação.
export function getCreationRacePowerIds(
  raceId: string,
  raceChoices: RaceSelections = {},
) {
  const choiceId = getRaceTierChoiceId(raceId);
  return choiceId
    ? toList(raceChoices?.[choiceId] as string | string[] | undefined)
    : [];
}

// Pré-requisitos que ainda faltam a um poder de raça.
export function getRacePowerMissingRequirements(
  power: RacePower,
  {
    ownedIds = [],
    energySource,
  }: { ownedIds?: string[]; energySource?: string } = {},
) {
  const missing: string[] = [];

  for (const requiredId of power.requires?.powers || []) {
    if (!ownedIds.includes(requiredId)) {
      missing.push(racePowers[requiredId]?.name || requiredId);
    }
  }

  if (
    power.requires?.energySource &&
    power.requires.energySource !== energySource
  ) {
    missing.push(
      `Fonte de Energia (${ENERGY_SOURCE_NAMES[power.requires.energySource]})`,
    );
  }

  return missing;
}

const ENERGY_SOURCE_NAMES: Readonly<Record<string, string>> = Object.freeze({
  alchemical: "alquímica",
  elemental: "elemental",
  sacred: "sagrada",
  steam: "vapor",
});

// Diferentão: poder de outra classe, com o nível na classe do poder igual ao
// nível de personagem –4. `value` tem o formato `classId:powerId`.
export function parseClassPowerRef(value: string | undefined) {
  const [classId, powerId] = String(value || "").split(":") as [string, string];
  const power = (classPowers[classId] || []).find(({ id }) => id === powerId);

  return power ? { classId, powerId, power } : null;
}

// Poderes de classe que dependem de escolhas extras (magia, atributo, escola,
// arma, familiar etc.) ou que concedem magias/atributos não podem ser
// emprestados pelo Diferentão: o motor não saberia aplicá-los.
const BORROW_BLOCKING_EFFECTS: readonly string[] = Object.freeze([
  "attributeBonus",
  "learnSpell",
  "learnOneSpell",
  "learnOneDivineSpell",
  "additionalKnownSpells",
]);
const BORROW_BLOCKING_POWER_IDS: readonly string[] = Object.freeze([
  "school-specialist",
  "familiar",
  "spirit-totem",
  "animal-companion",
  "wild-shape",
  "favored-enemy",
  "weapon-specialization",
  "foco-em-arma",
  "foco-em-magia",
  "foco-em-pericia",
  "magic-trick",
  "prayer",
]);

export function canBorrowClassPower(power: ClassPower) {
  return (
    !BORROW_BLOCKING_POWER_IDS.includes(power.id) &&
    !BORROW_BLOCKING_EFFECTS.some((key) => power.effect?.[key])
  );
}

// Situação do personagem ao escolher um poder de raça num nível.
type RacePowerContext = {
  classIds?: string[];
  character?: ClassPowerCharacter | null;
  characterLevel?: number;
};

function validateBorrowedClassPower(
  value: string,
  racePower: RacePower,
  context: RacePowerContext,
) {
  const ref = parseClassPowerRef(value);

  if (!ref) {
    return `Escolha um poder de classe válido para ${racePower.name}.`;
  }

  if (!canBorrowClassPower(ref.power)) {
    return `${ref.power.name} exige escolhas extras e não pode ser escolhido com ${racePower.name}.`;
  }

  if ((context.classIds || []).includes(ref.classId)) {
    return `${racePower.name} exige um poder de outra classe.`;
  }

  if (context.character) {
    const level = Math.max(0, (context.characterLevel || 1) - 4);
    const { eligible, missing } = evaluateClassPowerRequirements(
      ref.classId,
      ref.power,
      {
        ...context.character,
        classLevels: { ...context.character.classLevels, [ref.classId]: level },
      },
    );

    if (!eligible) {
      return `Pré-requisitos não atendidos para ${ref.power.name} (${racePower.name}): ${missing.join(", ")}.`;
    }
  }

  return null;
}

// Confere as informações extras de um poder (perícia, magia, opção fixa).
export function validateRacePowerOptions(
  power: RacePower,
  options: PowerChoiceOptions = {},
  context: RacePowerContext = {},
) {
  for (const spec of power.options || []) {
    const value = options?.[spec.key];

    if (typeof value !== "string" || !value) {
      return `Complete as informações de ${power.name}.`;
    }

    if (spec.kind === "skill" && !skills[value]) {
      return `Escolha uma perícia válida para ${power.name}.`;
    }

    if (spec.kind === "choice" && !spec.values!.includes(value)) {
      return `Escolha uma opção válida para ${power.name}.`;
    }

    if (spec.kind === "classPower") {
      const error = validateBorrowedClassPower(value, power, context);

      if (error) {
        return error;
      }
    }

    if (spec.kind === "spell") {
      const spell = spells.find(
        ({ id, circle, type }) =>
          id === value &&
          circle === spec.circle &&
          (!spec.spellType || type === spec.spellType),
      );

      if (!spell) {
        return `Escolha uma magia válida para ${power.name}.`;
      }
    }
  }

  return null;
}

// Poder de raça já escolhido num nível, com o patamar em que foi.
export type RacePowerChoice = OwnedPower & { tier?: string };

export type LevelRacePowerInput = {
  raceId?: string | null;
  raceChoices?: RaceSelections;
  choice?: OwnedPower;
  previousChoices?: RacePowerChoice[];
  characterLevel: number;
  classIds?: string[];
  character?: ClassPowerCharacter | null;
};

/**
 * Valida a escolha de um poder de raça no lugar de um poder de classe. Devolve a
 * mensagem de erro, ou `null` quando a escolha vale.
 */
export function validateLevelRacePower({
  raceId,
  raceChoices = {},
  choice,
  previousChoices = [],
  characterLevel,
  classIds = [],
  character = null,
}: LevelRacePowerInput) {
  const choiceId = getRaceTierChoiceId(raceId as string);
  const power = racePowers[choice?.id as string];

  if (!choiceId) {
    return "Esta raça não tem poderes para escolher no lugar de um poder de classe.";
  }

  if (!power || !getRacePowerPool(raceId as string).includes(power.id)) {
    return "O poder escolhido não pertence à raça do personagem.";
  }

  const tier = getRacePowerTier(characterLevel);
  if (previousChoices.some((previous) => previous.tier === tier)) {
    return "Só é possível escolher um poder de raça por patamar.";
  }

  const ownedIds = [
    ...getCreationRacePowerIds(raceId as string, raceChoices),
    ...previousChoices.map(({ id }) => id),
  ];

  if (!power.repeatable && ownedIds.includes(power.id)) {
    return `${power.name} já foi escolhido.`;
  }

  const missing = getRacePowerMissingRequirements(power, {
    ownedIds,
    energySource: raceChoices?.energySource,
  });
  if (missing.length > 0) {
    return `Pré-requisitos não atendidos para ${power.name}: ${missing.join(", ")}.`;
  }

  return validateRacePowerOptions(power, choice!.options, {
    classIds,
    character,
    characterLevel,
  });
}

type RacePowerEffects = {
  defenseBonus: number;
  additionalMana: number;
  flight: Flight | null;
  skillBonuses: SkillBonuses;
  loadAttribute: AttributeId | null;
  extraWornItem: number;
  hitPointsFromKeyAttribute: boolean;
  fortitudeUsesKeyAttribute: boolean;
  borrowedClassPowers: NonNullable<ReturnType<typeof parseClassPowerRef>>[];
};

/**
 * Soma o que o motor calcula dos poderes de raça escolhidos (na criação e nos
 * níveis).
 */
export function getRacePowerEffects(owned: readonly OwnedPower[] = []) {
  const result: RacePowerEffects = {
    defenseBonus: 0,
    additionalMana: 0,
    flight: null,
    skillBonuses: {},
    loadAttribute: null,
    extraWornItem: 0,
    hitPointsFromKeyAttribute: false,
    fortitudeUsesKeyAttribute: false,
    borrowedClassPowers: [],
  };

  for (const { id, options } of owned) {
    const effect = racePowers[id]?.effect;

    // Diferentão: o poder de outra classe passa a valer como poder do
    // personagem (requisitos para encadear poderes e bônus de PM).
    if (id === "diferentao") {
      const ref = parseClassPowerRef(options?.powerRef);

      if (ref) {
        result.borrowedClassPowers.push(ref);
      }
    }

    if (!effect) {
      continue;
    }

    result.defenseBonus += effect.defenseBonus || 0;
    result.additionalMana += effect.additionalMana || 0;
    result.extraWornItem += effect.extraWornItem || 0;
    result.flight ||= effect.flight || null;
    for (const [skillId, amount] of Object.entries(effect.skillBonuses || {})) {
      result.skillBonuses[skillId] =
        (result.skillBonuses[skillId] || 0) + amount;
    }
    result.loadAttribute ||= effect.loadAttribute || null;

    // Ex-Familiar: o motor aplica o que depende só de números (Gato, Sapo e
    // Rato); os demais benefícios ficam descritos na ficha.
    const familiar = effect.familiar
      ? arcanistFamiliarOptions[options?.[effect.familiar.option] as string]
          ?.effect
      : null;

    if (familiar) {
      if (familiar.stealthBonus) {
        result.skillBonuses.stealth =
          (result.skillBonuses.stealth || 0) + familiar.stealthBonus;
      }
      result.hitPointsFromKeyAttribute ||=
        familiar.keyAttributeAddsToMaximumHitPoints || false;
      result.fortitudeUsesKeyAttribute ||=
        familiar.keyAttributeReplacesConstitutionForFortitude || false;
    }

    if (effect.skillBonus && options?.[effect.skillBonus.option]) {
      const skillId = options[effect.skillBonus.option] as string;
      result.skillBonuses[skillId] =
        (result.skillBonuses[skillId] || 0) + effect.skillBonus.bonus;
    }
  }

  return result;
}

// Poderes de raça de um personagem: os da criação (com as informações extras
// em `raceChoices.powerOptions`) e os escolhidos nos níveis.
export function collectOwnedRacePowers(
  raceId: string | null | undefined,
  raceChoices: RaceSelections = {},
  levelChoices: readonly OwnedPower[] = [],
): OwnedPower[] {
  return [
    ...getCreationRacePowerIds(raceId as string, raceChoices).map((id) => ({
      id,
      options: raceChoices?.powerOptions?.[id] || {},
    })),
    ...levelChoices.map(({ id, options }) => ({ id, options: options || {} })),
  ];
}

// Chassi de bronze: a armadura não é acoplada e conta no limite de itens
// vestidos (-1 se houver armadura equipada).
export function getArmorWornItemAdjustment(
  raceId: string | null | undefined,
  raceChoices: RaceSelections | undefined,
  equipment: Partial<DraftEquipment> | null | undefined,
) {
  const traits = resolveRaceVariant(raceId as string, raceChoices)?.traits;

  return traits?.armorCountsAsWornItem && equipment?.armorId ? -1 : 0;
}

// Atributo-chave de conjuração do personagem (primeira classe conjuradora);
// sem classe conjuradora, Carisma (Ex-Familiar, Ameaças de Arton p. 183).
export function getSpellcastingKeyAttribute(
  classLevels: ClassLevels = {},
  classChoices: ClassChoicesById = {},
): AttributeId {
  for (const [classId, level] of Object.entries(classLevels)) {
    const mana = classes[classId]?.mana;

    if (!level || !mana) {
      continue;
    }

    const attribute =
      mana.attribute ||
      (mana.attributeChoice
        ? classes[classId]!.magicPaths?.[
            classChoices[classId]?.magicPath as ArcanistPath
          ]
        : null);

    if (attribute) {
      return attribute;
    }
  }

  return "charisma";
}

// Texto do que o motor aplica do familiar escolhido no Ex-Familiar; os demais
// benefícios seguem o familiar básico do arcanista (Tormenta20, p. 38).
export function describeFamiliarEffect(familiarId: string) {
  const familiar = arcanistFamiliarOptions[familiarId];
  const effect = familiar?.effect;

  if (!familiar) {
    return "";
  }

  const applied = [
    effect!.stealthBonus && `+${effect!.stealthBonus} em Furtividade`,
    effect!.keyAttributeAddsToMaximumHitPoints &&
      "soma o atributo-chave de conjuração (ou Carisma) aos PV",
    effect!.keyAttributeReplacesConstitutionForFortitude &&
      "usa o atributo-chave de conjuração (ou Carisma) em Fortitude no lugar de Constituição",
  ].filter(Boolean);

  return applied.length > 0
    ? `Familiar ${familiar.name}: ${applied.join("; ")} (aplicado na ficha).`
    : `Familiar ${familiar.name}: benefício conforme o familiar básico do arcanista (Tormenta20, p. 38).`;
}
