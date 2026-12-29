import { generalPowers } from "@/features/character-sheet/lib/rules/data/general-powers.js";
import {
  barbarianTotems,
  classPowers,
} from "@/features/character-sheet/lib/rules/data/class-powers/index.js";
import { getBloodlineSpellAccess, getBloodlineTier } from "./bloodlines.js";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.js";

// Funções puras que derivam seleções (níveis, poderes e magias) da lista de
// níveis do personagem.

export function getClassLevels(levels) {
  return levels.reduce((result, entry) => {
    if (entry?.classId && classes[entry.classId]) {
      result[entry.classId] = (result[entry.classId] || 0) + 1;
    }
    return result;
  }, {});
}

export function getBloodlineAllowedSpellIds(levels, classChoices = {}) {
  return getBloodlineSpellAccess(
    classChoices,
    getBloodlineTier(
      levels
        .filter(
          (entry) =>
            entry.classId === "arcanist" && entry.power?.type === "class",
        )
        .map((entry) => entry.power.id),
    ),
  ).allowedSpellIds;
}

export function getSpellChoicesForClass(classId, levels, classChoices = {}) {
  const choices = levels.filter(
    (entry) => entry.classId === classId && entry.power?.type === "class",
  );
  const powers = choices.map((entry) =>
    (classPowers[classId] || []).find(({ id }) => id === entry.power.id),
  );
  const bloodlineSpellIds =
    classId === "arcanist"
      ? getBloodlineSpellAccess(
          classChoices,
          getBloodlineTier(
            choices
              .filter((entry) => entry.power?.type === "class")
              .map((entry) => entry.power.id),
          ),
        ).fixedSpellIds
      : [];
  return {
    additionalKnownSpells:
      powers.reduce(
        (total, power) =>
          total +
          (power?.effect?.additionalKnownSpells || 0) +
          (power?.effect?.learnOneDivineSpell || 0) +
          (power?.effect?.learnOneSpell ? 1 : 0) +
          (power?.effect?.learnSpell ? 1 : 0),
        0,
      ) + bloodlineSpellIds.length,
    fixedSpellIds: [
      ...powers
        .map((power, index) => {
          if (typeof power?.effect?.learnSpell === "string") {
            return power.effect.learnSpell;
          }
          if (choices[index]?.power.id === "spirit-totem") {
            return barbarianTotems[choices[index].power.options?.totemId]
              ?.spell;
          }
          return null;
        })
        .filter((spellId) => typeof spellId === "string"),
      ...bloodlineSpellIds,
    ],
    selectedSpellIds: choices
      .map((entry) => entry.power.options?.spellId)
      .filter(Boolean),
  };
}

export function getSelectedKnownSpellIds(
  knownSpellsByClass,
  levels,
  classChoices = {},
) {
  const classIds = [
    ...new Set([
      ...Object.keys(knownSpellsByClass),
      ...levels.map((entry) => entry.classId),
    ]),
  ];
  return [
    ...Object.values(knownSpellsByClass).flat(),
    ...classIds.flatMap((classId) => {
      const choices = getSpellChoicesForClass(classId, levels, classChoices);
      return [...choices.fixedSpellIds, ...choices.selectedSpellIds];
    }),
  ];
}

// Poderes gerais que o personagem já tem desde a criação (poder de combate ou
// geral da origem, poder geral da raça, Versátil, deformidade, idade). Contam
// como já escolhidos e valem de pré-requisito nos níveis.
export function getStartingGeneralPowers({
  originSelections = {},
  raceChoices = {},
  startingPowerIds = [],
} = {}) {
  const memory = raceChoices.posthumousMemory;
  const ids = [
    originSelections.combatPower,
    originSelections.generalPower,
    raceChoices.generalPower,
    memory?.type === "general-power" ? memory.id : null,
    ...startingPowerIds,
  ];

  return [
    ...new Set(ids.filter((id) => id && Object.hasOwn(generalPowers, id))),
  ];
}

export function getSelectedPowers(levels, startingGeneralPowers = []) {
  return levels.reduce(
    (result, entry) => {
      if (entry?.power?.type && entry.power.id) {
        result[entry.power.type].push(entry.power.id);
      }
      return result;
    },
    {
      class: [],
      general: [...startingGeneralPowers],
      tormenta: [],
      race: [],
      distinction: [],
      gift: [],
    },
  );
}

// Leva ao 1º nível da evolução as escolhas de classe feitas na criação.
export function withCreationFeatureChoices(levels, classId, featureChoices) {
  const [first, ...rest] = levels;

  return first?.classId === classId
    ? [
        {
          ...first,
          featureChoices: { ...first.featureChoices, ...featureChoices },
        },
        ...rest,
      ]
    : levels;
}
