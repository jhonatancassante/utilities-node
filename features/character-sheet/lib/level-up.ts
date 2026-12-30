import { getFeatureLabel } from "@/features/character-sheet/lib/labels.ts";
import { MAX_CHARACTER_LEVEL } from "@/features/character-sheet/lib/rules/constants.ts";
import {
  PARTNER_MASTER_LEVEL,
  PARTNER_VETERAN_LEVEL,
  SACRED_MOUNT_MASTER_LEVEL,
  SACRED_MOUNT_MINIMUM_LEVEL,
  getPartnerLimit,
} from "@/features/character-sheet/lib/rules/partners.ts";
import type { ProgressionLevel } from "@/features/character-sheet/lib/rules/progression.ts";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";

// Etapas do modal "Subir de nível".
export const LEVEL_UP_STEPS = Object.freeze([
  { id: "class", label: "Escolha de classe" },
  { id: "gains", label: "Ganhos do nível" },
  { id: "choices", label: "Escolhas do nível" },
]);

export function canLevelUp(currentLevel: number) {
  return Number.isInteger(currentLevel) && currentLevel < MAX_CHARACTER_LEVEL;
}

// Classes já presentes antes do nível `index`, sem repetir, na ordem de entrada.
export function previousClassIds(
  levels: readonly ProgressionLevel[],
  index: number,
) {
  return [...new Set(levels.slice(0, index).map(({ classId }) => classId))];
}

// Ganho fixo por nível de uma classe (o modificador de Constituição soma à
// parte).
export function describeClassGains(classId: string) {
  const characterClass = classes[classId];

  if (!characterClass) {
    return null;
  }

  return {
    hitPoints: characterClass.hitPoints.perLevel,
    mana: characterClass.mana.perLevel,
  };
}

// Habilidades que o nível `characterLevel` concede, já com o rótulo.
export function featuresGainedAt(
  classFeaturesByLevel: readonly {
    characterLevel: number;
    features: string[];
  }[] = [],
  characterLevel: number,
) {
  const entry = classFeaturesByLevel.find(
    (item) => item.characterLevel === characterLevel,
  );

  return (entry?.features || []).map((id) => getFeatureLabel(id));
}

// O modal só avança quando a progressão inteira está sem pendências.
export function canAdvanceLevelUp(progressionErrors: readonly string[] = []) {
  return progressionErrors.length === 0;
}

// Parceiros e montarias só mudam em alguns níveis: quando o limite sobe (5º e
// 17º), quando o parceiro evolui (7º e 15º) e quando a montaria sagrada do
// paladino evolui (5º e 11º nível de paladino). Fora deles a seção só aparece
// se houver pendência de parceiro, para o assistente nunca travar sem campo.
export function partnersChangeAtLevel({
  characterLevel,
  classId,
  classLevel,
  errors = [],
}: {
  characterLevel: number;
  classId: string;
  classLevel: number;
  errors?: readonly string[];
}) {
  return (
    getPartnerLimit(characterLevel) > getPartnerLimit(characterLevel - 1) ||
    characterLevel === PARTNER_VETERAN_LEVEL ||
    characterLevel === PARTNER_MASTER_LEVEL ||
    (classId === "paladin" &&
      [SACRED_MOUNT_MINIMUM_LEVEL, SACRED_MOUNT_MASTER_LEVEL].includes(
        classLevel,
      )) ||
    errors.some((error) => /parceiro|montaria/i.test(error))
  );
}
