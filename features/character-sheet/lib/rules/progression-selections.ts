import { generalPowers } from "@/features/character-sheet/lib/rules/data/general-powers.ts";
import {
  barbarianTotems,
  classPowers,
} from "@/features/character-sheet/lib/rules/data/class-powers/index.ts";
import { getBloodlineSpellAccess, getBloodlineTier } from "./bloodlines.ts";
import { getSpellcastingProgress } from "./spellcasting.ts";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";
import type {
  FeatureChoices,
  OriginSelections,
} from "@/features/character-sheet/lib/rules/creation-draft.ts";
import type { RaceSelections } from "@/features/character-sheet/lib/rules/data/races.ts";
import type {
  ClassChoicesById,
  ClassLevels,
  PowerChoiceType,
  ProgressionLevel,
} from "./progression.ts";

// Poderes já escolhidos, por tipo.
export type SelectedPowers = Record<PowerChoiceType, string[]>;

// Funções puras que derivam seleções (níveis, poderes e magias) da lista de
// níveis do personagem.

export function getClassLevels(levels: readonly (ProgressionLevel | null)[]) {
  return levels.reduce<ClassLevels>((result, entry) => {
    if (entry?.classId && classes[entry.classId]) {
      result[entry.classId] = (result[entry.classId] || 0) + 1;
    }
    return result;
  }, {});
}

export function getBloodlineAllowedSpellIds(
  levels: readonly ProgressionLevel[],
  classChoices: ClassChoicesById = {},
) {
  return getBloodlineSpellAccess(
    classChoices,
    getBloodlineTier(
      levels
        .filter(
          (entry) =>
            entry.classId === "arcanist" && entry.power?.type === "class",
        )
        .map((entry) => entry.power!.id),
    ),
  ).allowedSpellIds;
}

export function getSpellChoicesForClass(
  classId: string,
  levels: readonly ProgressionLevel[],
  classChoices: ClassChoicesById = {},
) {
  // Só entram níveis com poder de classe: `power` existe em todos eles.
  const choices = levels.filter(
    (entry) => entry.classId === classId && entry.power?.type === "class",
  );
  const powers = choices.map((entry) =>
    (classPowers[classId] || []).find(({ id }) => id === entry.power!.id),
  );
  const bloodlineSpellIds =
    classId === "arcanist"
      ? getBloodlineSpellAccess(
          classChoices,
          getBloodlineTier(
            choices
              .filter((entry) => entry.power?.type === "class")
              .map((entry) => entry.power!.id),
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
          if (choices[index]?.power!.id === "spirit-totem") {
            return barbarianTotems[
              choices[index].power!.options?.totemId as string
            ]?.spell;
          }
          return null;
        })
        .filter((spellId) => typeof spellId === "string"),
      ...bloodlineSpellIds,
    ],
    selectedSpellIds: choices
      .map((entry) => entry.power!.options?.spellId)
      .filter(Boolean) as string[],
  };
}

// Tira do fim as magias que os níveis já não dão: sem isto, quem remove um nível fica
// com magias a mais e sem campo para tirá-las. Sem excesso, devolve o mesmo objeto.
export function trimKnownSpells(
  knownSpellsByClass: Record<string, string[]>,
  selectedSchoolsByClass: Record<string, string[]>,
  levels: readonly ProgressionLevel[],
  classChoices: ClassChoicesById = {},
) {
  const classLevels = getClassLevels(levels);
  const trimmed: Record<string, string[]> = {};

  for (const [classId, spellIds] of Object.entries(knownSpellsByClass)) {
    if (!classLevels[classId]) {
      continue;
    }

    trimmed[classId] = spellIds;

    try {
      const { knownSpells } = getSpellcastingProgress({
        classId,
        classLevel: classLevels[classId],
        classPath:
          classChoices[classId]?.magicPath || classChoices[classId]?.path,
        selectedSchools: selectedSchoolsByClass[classId],
      });
      const choices = getSpellChoicesForClass(classId, levels, classChoices);
      const allowed = Math.max(
        0,
        knownSpells +
          choices.additionalKnownSpells -
          choices.fixedSpellIds.length -
          choices.selectedSpellIds.length,
      );

      if (spellIds.length > allowed) {
        trimmed[classId] = spellIds.slice(0, allowed);
      }
    } catch {
      // Falta o caminho da classe ou as escolas: ainda não há quantidade a conferir.
    }
  }

  return Object.keys(knownSpellsByClass).every(
    (classId) => trimmed[classId] === knownSpellsByClass[classId],
  )
    ? knownSpellsByClass
    : trimmed;
}

export function getSelectedKnownSpellIds(
  knownSpellsByClass: Record<string, string[]>,
  levels: readonly ProgressionLevel[],
  classChoices: ClassChoicesById = {},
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

type StartingGeneralPowersInput = {
  originSelections?: OriginSelections;
  raceChoices?: RaceSelections;
  startingPowerIds?: (string | null)[];
};

// Poderes gerais que o personagem já tem desde a criação (poder de combate ou
// geral da origem, poder geral da raça, Versátil, deformidade, idade). Contam
// como já escolhidos e valem de pré-requisito nos níveis.
export function getStartingGeneralPowers({
  originSelections = {},
  raceChoices = {},
  startingPowerIds = [],
}: StartingGeneralPowersInput = {}) {
  const memory = raceChoices.posthumousMemory;
  const ids = [
    originSelections.combatPower,
    originSelections.generalPower,
    raceChoices.generalPower,
    memory?.type === "general-power" ? memory.id : null,
    ...startingPowerIds,
  ];

  return [
    ...new Set(
      ids.filter((id) => id && Object.hasOwn(generalPowers, id)) as string[],
    ),
  ];
}

export function getSelectedPowers(
  levels: readonly (ProgressionLevel | null)[],
  startingGeneralPowers: readonly string[] = [],
) {
  return levels.reduce<SelectedPowers>(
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
export function withCreationFeatureChoices(
  levels: ProgressionLevel[],
  classId: string,
  featureChoices: FeatureChoices | undefined,
) {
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
