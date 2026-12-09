import { barbarianTotems, classPowers } from "./data/class-powers/index.js";
import { classes } from "./data/classes.js";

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

export function getSpellChoicesForClass(classId, levels, classChoices = {}) {
  const choices = levels.filter(
    (entry) => entry.classId === classId && entry.power?.type === "class",
  );
  const powers = choices.map((entry) =>
    (classPowers[classId] || []).find(({ id }) => id === entry.power.id),
  );
  const feySpellId =
    classId === "arcanist" && classChoices.arcanist?.bloodlineId === "fey"
      ? classChoices.arcanist.bloodlineChoices?.spellId
      : null;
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
      ) + (feySpellId ? 1 : 0),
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
      ...(feySpellId ? [feySpellId] : []),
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

export function getSelectedPowers(levels) {
  return levels.reduce(
    (result, entry) => {
      if (entry?.power?.type && entry.power.id) {
        result[entry.power.type].push(entry.power.id);
      }
      return result;
    },
    { class: [], general: [], tormenta: [], race: [] },
  );
}
