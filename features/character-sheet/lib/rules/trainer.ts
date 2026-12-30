import type { TrainerCompanionChoice } from "./creation-draft.ts";
import type {
  AttributeId,
  Attributes,
} from "@/features/character-sheet/lib/rules/data/attributes.ts";
import type { ProgressionLevel } from "./progression.ts";
import {
  TRAINER_CLASS_ID,
  TRAINER_TRICK_LEVELS,
  trainerAttributeIds,
  trainerBreathEnergies,
  trainerCompanionBaseAttributes,
  trainerCompanionSizes,
  trainerCompanionSkillIds,
  trainerCompanionTricks,
  trainerCompanionTypes,
  trainerManeuvers,
  trainerMascots,
  trainerMovementModes,
  trainerNaturalWeaponTypes,
  trainerSpiritEnergies,
  type TrainerCompanionTrick,
} from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/trainer.ts";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.ts";
import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.ts";

export {
  trainerCompanionSizes,
  trainerCompanionTricks,
  trainerCompanionTypes,
  trainerMascots,
};

export type TrainerCompanionDefinition = Omit<TrainerCompanionChoice, "tricks">;

export type TrainerTrickGrant = {
  trickId?: string;
  option?: string;
  level: number;
  source?: string;
};

export type TrainerCompanion = {
  definition: TrainerCompanionDefinition;
  createdAtLevel: number;
  grants: TrainerTrickGrant[];
  // Treinador Eclético.
  useCharacterLevel?: boolean;
};

type TrainerBuild = {
  trainerLevel: number;
  companions: TrainerCompanion[];
  training: string | null;
  mount: boolean;
  mascots: (string | undefined)[];
  useCharacterLevel: boolean;
  errors: string[];
};

// Patamares (Tormenta20): iniciante 1–4, veterano 5–10, campeão 11–16 e
// lenda 17–20.
export function getTrainerTier(level: number) {
  if (level >= 17) {
    return 4;
  }
  if (level >= 11) {
    return 3;
  }
  if (level >= 5) {
    return 2;
  }
  return 1;
}

// Truques do melhor amigo vindos apenas do nível de treinador.
export function getTrainerTrickSlots(trainerLevel: number) {
  return (
    2 + TRAINER_TRICK_LEVELS.filter((level) => level <= trainerLevel).length
  );
}

export function isTrainerTrickLevel(trainerLevel: number) {
  return TRAINER_TRICK_LEVELS.includes(trainerLevel);
}

const firstCircleSpellIds = new Set(
  spells.filter(({ circle }) => circle === 1).map(({ id }) => id),
);

export function getTrainerInnateMagicOptions() {
  return spells
    .filter(({ circle }) => circle === 1)
    .map(({ id, name, type }) => ({ id, name, type }));
}

export function validateTrainerTrickOption(
  trick: TrainerCompanionTrick,
  option?: string | null,
) {
  if (!trick.option) {
    return option === undefined || option === "" || option === null;
  }
  if (typeof option !== "string" || !option) {
    return false;
  }
  if (trick.option === "movementMode") {
    return Object.hasOwn(trainerMovementModes, option);
  }
  if (trick.option === "maneuver") {
    return Object.hasOwn(trainerManeuvers, option);
  }
  if (trick.option === "energy") {
    return Object.hasOwn(trainerBreathEnergies, option);
  }
  if (trick.option === "spell") {
    return firstCircleSpellIds.has(option);
  }
  if (trick.option === "attributes") {
    // "+2 em um atributo e +1 em outro": `principal|secundário`.
    const [major, minor, ...rest] = option.split("|");
    return (
      rest.length === 0 &&
      major !== minor &&
      trainerAttributeIds.includes(major!) &&
      trainerAttributeIds.includes(minor!)
    );
  }
  return false;
}

function countNaturalWeapons(
  companion: TrainerCompanionDefinition,
  grants: TrainerTrickGrant[],
) {
  const hasHumanoid = grants.some(({ trickId }) => trickId === "humanoid");
  const base = hasHumanoid ? 0 : 1;
  const monster =
    trainerCompanionTypes[companion.type!]?.secondNaturalWeapon === true
      ? 1
      : 0;
  const extra = grants.filter(({ trickId }) => trickId === "extra-weapon");
  return base + monster + extra.length;
}

function meetsTrickRequirements(
  trick: TrainerCompanionTrick,
  companion: TrainerCompanionDefinition,
  owned: TrainerTrickGrant[],
  trainerLevel: number,
) {
  const requires = trick.requires || {};

  if (requires.types && !requires.types.includes(companion.type!)) {
    return false;
  }
  if (requires.minLevel && trainerLevel < requires.minLevel) {
    return false;
  }
  if (requires.size && companion.size !== requires.size) {
    return false;
  }
  if (
    requires.tricks &&
    !requires.tricks.every((id) => owned.some(({ trickId }) => trickId === id))
  ) {
    return false;
  }
  if (
    requires.naturalWeapons &&
    countNaturalWeapons(companion, owned) < requires.naturalWeapons
  ) {
    return false;
  }
  return true;
}

export function validateTrainerCompanionDefinition(
  companion?:
    (TrainerCompanionDefinition & { tricks?: { trickId?: string }[] }) | null,
) {
  const errors: string[] = [];

  if (!companion || typeof companion !== "object") {
    return ["Defina o melhor amigo."];
  }
  if (!trainerCompanionTypes[companion.type!]) {
    errors.push("Escolha o tipo do melhor amigo.");
  }
  if (!trainerCompanionSizes[companion.size!]) {
    errors.push("Escolha o tamanho do melhor amigo.");
  }
  const hasHumanoid = (companion.tricks || []).some(
    ({ trickId }) => trickId === "humanoid",
  );
  if (
    !hasHumanoid &&
    !Object.hasOwn(trainerNaturalWeaponTypes, companion.weaponType!)
  ) {
    errors.push(
      "Escolha o tipo de dano da arma natural do melhor amigo (corte, impacto ou perfuração).",
    );
  }
  const skillIds = Array.isArray(companion.skills) ? companion.skills : [];
  if (
    skillIds.length !== 3 ||
    new Set(skillIds).size !== 3 ||
    skillIds.some((id) => !trainerCompanionSkillIds.includes(id))
  ) {
    errors.push("Escolha 3 perícias treinadas diferentes para o melhor amigo.");
  }
  if (
    companion.type === "spirit" &&
    !Object.hasOwn(trainerSpiritEnergies, companion.energy!)
  ) {
    errors.push(
      "Escolha a energia (positiva ou negativa) da forma incorpórea do espírito.",
    );
  }

  return errors;
}

// `companions`: [{ definition, createdAtLevel, grants: [{ trickId, option,
// level }] }]. Os truques são validados na ordem em que foram recebidos.
export function validateTrainerBuild(companions: TrainerCompanion[]) {
  const errors: string[] = [];

  companions.forEach((entry, index) => {
    const label = companions.length > 1 ? ` ${index + 1}` : "";
    const definition = entry.definition || {};
    const definitionErrors = validateTrainerCompanionDefinition({
      ...definition,
      tricks: entry.grants,
    });
    errors.push(
      ...definitionErrors.map((message) => `Melhor amigo${label}: ${message}`),
    );

    const owned: TrainerTrickGrant[] = [];
    for (const grant of entry.grants) {
      const trick = trainerCompanionTricks[grant.trickId!];
      if (!trick) {
        errors.push(`Melhor amigo${label}: truque inválido.`);
        continue;
      }
      if (!validateTrainerTrickOption(trick, grant.option)) {
        errors.push(
          `Melhor amigo${label}: complete a escolha adicional do truque ${trick.name}.`,
        );
        continue;
      }
      const repeated = owned.filter(({ trickId }) => trickId === trick.id);
      if (repeated.length > 0) {
        if (!trick.repeatable) {
          errors.push(
            `Melhor amigo${label}: o truque ${trick.name} só pode ser escolhido uma vez.`,
          );
          continue;
        }
        if (repeated.some(({ option }) => option === grant.option)) {
          errors.push(
            `Melhor amigo${label}: ${trick.name} já foi escolhido com a mesma opção.`,
          );
          continue;
        }
        if (trick.id === "special-movement" && repeated.length >= 2) {
          errors.push(
            `Melhor amigo${label}: Deslocamento Especial só pode ser escolhido duas vezes.`,
          );
          continue;
        }
        if (
          trick.oncePerTier &&
          repeated.some(
            ({ level }) =>
              getTrainerTier(level) === getTrainerTier(grant.level),
          )
        ) {
          errors.push(
            `Melhor amigo${label}: ${trick.name} só pode ser escolhido uma vez por patamar.`,
          );
          continue;
        }
      }
      if (trick.creationOnly && grant.level !== entry.createdAtLevel) {
        errors.push(
          `Melhor amigo${label}: ${trick.name} só pode ser escolhido na criação do melhor amigo.`,
        );
        continue;
      }
      if (!meetsTrickRequirements(trick, definition, owned, grant.level)) {
        errors.push(
          `Melhor amigo${label}: os pré-requisitos de ${trick.name} não foram atendidos.`,
        );
        continue;
      }
      owned.push(grant);
    }
  });

  return { valid: errors.length === 0, errors: [...new Set(errors)] };
}

const attributeBonusFromTricks = (grants: TrainerTrickGrant[]) => {
  const bonus: Record<string, number> = {};
  for (const grant of grants) {
    if (grant.trickId === "conditioning" && typeof grant.option === "string") {
      const [major, minor] = grant.option.split("|");
      // Só um dos dois atributos escolhido: a opção ainda não vale.
      if (major && minor) {
        bonus[major] = (bonus[major] || 0) + 2;
        bonus[minor] = (bonus[minor] || 0) + 1;
      }
    }
    if (grant.trickId === "huge") {
      bonus.strength = (bonus.strength || 0) + 1;
    }
  }
  return bonus;
};

const SIZE_LADDER = ["small", "medium", "large", "huge"];

// Ficha calculada do melhor amigo (Heróis de Arton, p. 20).
export function getTrainerCompanionSheet(
  companion: Pick<TrainerCompanion, "definition" | "useCharacterLevel"> & {
    grants?: Partial<TrainerTrickGrant>[];
  },
  {
    trainerLevel,
    characterLevel = trainerLevel,
    trainerCharisma = 0,
    training = null,
    perfectSynchrony = false,
  }: {
    trainerLevel: number;
    characterLevel?: number;
    trainerCharisma?: number;
    training?: string | null;
    perfectSynchrony?: boolean;
  },
) {
  const definition = companion.definition;
  const grants = (companion.grants || []) as TrainerTrickGrant[];
  const has = (id: string) => grants.some(({ trickId }) => trickId === id);
  const type = trainerCompanionTypes[definition.type!];
  // Treinador Eclético: usa o nível de personagem (pré-requisito 6º).
  const level = companion.useCharacterLevel ? characterLevel : trainerLevel;
  const intensive = training === "intensive" && trainerLevel >= 5;

  const attributes: Attributes = { ...trainerCompanionBaseAttributes };
  for (const [id, value] of Object.entries(type?.attributes || {})) {
    attributes[id as AttributeId] += value;
  }
  if (has("humanoid")) {
    attributes.intelligence = -2;
  }
  for (const [id, value] of Object.entries(attributeBonusFromTricks(grants))) {
    attributes[id as AttributeId] += value;
  }

  const constitution = attributes.constitution;
  const hitPoints =
    16 +
    constitution +
    (level - 1) * (4 + constitution) +
    (intensive ? 4 * level : 0);

  const damageReduction = (() => {
    const fromTrick = has("damage-reduction") ? 5 : 0;
    const fromTraining = !intensive
      ? 0
      : trainerLevel >= 17
        ? 15
        : trainerLevel >= 11
          ? 10
          : 5;
    // Bônus iguais não se acumulam: vale o maior.
    return Math.max(fromTrick, fromTraining);
  })();

  const trainedSkills = new Set(definition.skills || []);
  for (const skillId of type?.trainedSkills || []) {
    trainedSkills.add(skillId);
  }
  if (has("swift")) {
    trainedSkills.add("athletics");
  }
  const trainingBonus = level <= 6 ? 2 : level <= 14 ? 4 : 6;
  const spiritBonusAttribute =
    definition.type === "spirit"
      ? definition.energy === "positive"
        ? "wisdom"
        : "charisma"
      : null;

  const skillBonuses: Record<string, { trained: boolean; bonus: number }> = {};
  for (const skillId of trainerCompanionSkillIds) {
    const attribute = skills[skillId]!.attribute;
    skillBonuses[skillId] = {
      trained: trainedSkills.has(skillId),
      bonus:
        Math.floor(level / 2) +
        attributes[attribute] +
        (trainedSkills.has(skillId) ? trainingBonus : 0) +
        (skillId === "athletics" && has("swift") ? 2 : 0),
    };
  }

  const defense =
    10 +
    attributes.dexterity +
    trainerCharisma +
    (has("defensive-training") ? level : Math.floor(level / 2)) +
    (has("swift") ? 2 : 0);

  const baseSpeed = 12 + (has("swift") ? 3 : 0);
  const movement = {
    walk: baseSpeed,
    ...(has("winged") ? { fly: 15 } : {}),
    ...(has("wings") && !has("winged") ? { hover: 12 } : {}),
    ...(grants.some(
      ({ trickId, option }) =>
        trickId === "special-movement" && option === "climb",
    )
      ? { climb: baseSpeed }
      : {}),
    ...(grants.some(
      ({ trickId, option }) =>
        trickId === "special-movement" && option === "swim",
    )
      ? { swim: baseSpeed }
      : {}),
    ...(definition.type === "spirit" ? { incorporealFly: 9 } : {}),
  };

  const sizeIndex = Math.min(
    SIZE_LADDER.length - 1,
    SIZE_LADDER.indexOf(definition.size!) +
      (has("huge") ? 1 : 0) +
      (perfectSynchrony ? 1 : 0),
  );

  const damageSteps = (has("fierce") ? 1 : 0) + (has("huge") ? 1 : 0);
  const threatMargin = (type?.threatMarginBonus || 0) + (has("fierce") ? 2 : 0);
  const marshalBonus = has("martial-training") ? 1 + getTrainerTier(level) : 0;
  const attackBonus =
    Math.floor(level / 2) +
    Math.max(attributes.strength, attributes.dexterity) +
    trainingBonus +
    (has("fierce") ? 2 : 0) +
    marshalBonus;

  return {
    type: definition.type,
    size: SIZE_LADDER[sizeIndex],
    level,
    attributes,
    hitPoints,
    defense,
    damageReduction,
    movement,
    skills: skillBonuses,
    spiritSkillBonus: spiritBonusAttribute
      ? { attribute: spiritBonusAttribute, bonus: 2 }
      : null,
    naturalWeapons: {
      count: countNaturalWeapons(definition, grants),
      damage: "1d8",
      damageSteps,
      damageType: definition.weaponType || null,
      threatMargin,
      attackBonus,
      damageBonus: marshalBonus,
    },
    tricks: grants.map(({ trickId, option }) => ({ id: trickId, option })),
  };
}

export function validateTrainerMascots(mascotIds: string[]) {
  const errors: string[] = [];
  const seen = new Set();
  for (const id of mascotIds) {
    if (!trainerMascots[id]) {
      errors.push("Escolha um mascote válido.");
    } else if (seen.has(id)) {
      errors.push(`O mascote ${trainerMascots[id]!.name} já foi escolhido.`);
    }
    seen.add(id);
  }
  return errors;
}

function parseTeachedTrick(value?: string) {
  if (typeof value !== "string") {
    return null;
  }
  const [companion, trickId, ...rest] = value.split(":");
  const index = Number(companion);
  if (!Number.isInteger(index) || index < 0 || !trickId) {
    return null;
  }
  return { companion: index, trickId, option: rest.join(":") || undefined };
}

export function buildTeachedTrickValue({
  companion,
  trickId,
  option,
}: {
  companion?: number | string;
  trickId?: string;
  option?: string;
}) {
  return [companion, trickId, option]
    .filter((part) => part !== undefined && part !== "")
    .join(":");
}

function readCreationTricks(definition?: TrainerCompanionChoice) {
  return (Array.isArray(definition?.tricks) ? definition.tricks : []).map(
    (trick) => ({ trickId: trick?.id, option: trick?.option || undefined }),
  );
}

function stripTricks(
  definition?: TrainerCompanionChoice,
): TrainerCompanionDefinition {
  const rest = { ...(definition || {}) };
  delete rest.tricks;
  return rest;
}

// Reúne tudo que o treinador escolhe ao longo da evolução: melhores amigos,
// truques, Treino Especializado e poderes que mexem nos amigos. `levels` são
// as entradas da evolução (classId, featureChoices, power).
export function collectTrainerBuild(
  levels: readonly ProgressionLevel[],
): TrainerBuild {
  const errors: string[] = [];
  const companions: TrainerCompanion[] = [];
  let trainerLevel = 0;
  let training: string | null = null;
  let mount = false;
  let useCharacterLevel = false;
  const mascots: (string | undefined)[] = [];
  const trainerPowerIds: string[] = [];
  const levelsByCharacterLevel: {
    characterLevel: number;
    trainerLevel: number;
  }[] = [];

  levels.forEach((entry, index) => {
    if (entry?.classId !== TRAINER_CLASS_ID) {
      return;
    }
    trainerLevel += 1;
    const characterLevel = index + 1;
    const prefix = `Nível ${characterLevel}:`;
    const choices = entry.featureChoices || {};
    levelsByCharacterLevel.push({ characterLevel, trainerLevel });

    if (trainerLevel === 1) {
      const definition = choices.companion;
      const creationTricks = readCreationTricks(definition);
      const slots = getTrainerTrickSlots(1);
      if (creationTricks.length !== slots) {
        errors.push(`${prefix} escolha ${slots} truques para o melhor amigo.`);
      }
      companions.push({
        definition: stripTricks(definition),
        createdAtLevel: 1,
        grants: creationTricks.map((trick) => ({ ...trick, level: 1 })),
      });
    }

    if (trainerLevel === 5) {
      if (!["numbers", "intensive"].includes(choices.training!)) {
        errors.push(`${prefix} escolha o Treino Especializado.`);
      } else {
        training = choices.training!;
      }
      if (training === "numbers") {
        const definition = choices.secondCompanion;
        const creationTricks = readCreationTricks(definition);
        const slots = getTrainerTrickSlots(5);
        if (creationTricks.length !== slots) {
          errors.push(
            `${prefix} escolha ${slots} truques para o segundo melhor amigo.`,
          );
        }
        companions.push({
          definition: stripTricks(definition),
          createdAtLevel: 5,
          grants: creationTricks.map((trick) => ({ ...trick, level: 5 })),
        });
      }
    }

    const trickGrants = Array.isArray(choices.trainerTricks)
      ? choices.trainerTricks
      : [];
    const expected: number[] = [];
    if (isTrainerTrickLevel(trainerLevel)) {
      companions.forEach((_, companionIndex) => expected.push(companionIndex));
    }
    if (training === "intensive" && [5, 11].includes(trainerLevel)) {
      expected.push(0);
    }
    const given = trickGrants.map(({ companion }) => Number(companion));
    if (
      given.length !== expected.length ||
      [...given].sort().join() !== [...expected].sort().join()
    ) {
      errors.push(
        `${prefix} escolha ${expected.length} truque(s) para o melhor amigo.`,
      );
    } else {
      for (const grant of trickGrants) {
        // Os índices batem com `expected`, que só tem amigos existentes.
        companions[Number(grant.companion)]!.grants.push({
          trickId: grant.id,
          option: grant.option || undefined,
          level: trainerLevel,
        });
      }
    }

    const power = entry.power;
    if (power && trainerLevel >= 2) {
      trainerPowerIds.push(power.id);
      if (power.id === "teach-trick") {
        const teached = parseTeachedTrick(power.options?.teachedTrick);
        if (!teached || !companions[teached.companion]) {
          errors.push(
            `${prefix} escolha o melhor amigo e o truque de Ensinar Truque.`,
          );
        } else {
          companions[teached.companion]!.grants.push({
            trickId: teached.trickId,
            option: teached.option,
            level: trainerLevel,
            source: "teach-trick",
          });
        }
      }
      if (power.id === "mascot") {
        mascots.push(power.options?.mascotId);
      }
      if (power.id === "eclectic-trainer") {
        useCharacterLevel = true;
      }
    }
  });

  if (companions.some(({ definition }) => definition?.isMount === true)) {
    mount = true;
  }

  errors.push(...validateTrainerMascots(mascots.filter(Boolean) as string[]));

  const build = validateTrainerBuild(companions);
  errors.push(...build.errors);

  return {
    trainerLevel,
    companions: companions.map((companion) => ({
      ...companion,
      useCharacterLevel,
    })),
    training,
    mount,
    mascots,
    useCharacterLevel,
    errors: [...new Set(errors)],
  };
}

// Escolhas que os pré-requisitos de poder de treinador consultam.
export function getTrainerFeatureChoices(levels: readonly ProgressionLevel[]) {
  const build = collectTrainerBuild(levels);
  return {
    ...(build.training ? { training: build.training } : {}),
    ...(build.mount ? { mount: "yes" } : {}),
  };
}

// Opções de escolha adicional de um truque, como pares [valor, rótulo].
export function getTrainerTrickOptionChoices(
  trick?: TrainerCompanionTrick | null,
): [string, string][] {
  if (trick?.option === "movementMode") {
    return Object.entries(trainerMovementModes);
  }
  if (trick?.option === "maneuver") {
    return Object.entries(trainerManeuvers);
  }
  if (trick?.option === "energy") {
    return Object.entries(trainerBreathEnergies);
  }
  if (trick?.option === "spell") {
    return getTrainerInnateMagicOptions().map(({ id, name, type }) => [
      id,
      `${name} (${type === "arcane" ? "arcana" : "divina"})`,
    ]);
  }
  return [];
}
