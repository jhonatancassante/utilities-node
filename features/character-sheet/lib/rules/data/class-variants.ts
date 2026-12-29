import type { CharacterClass } from "./classes.ts";
import {
  classVariantDefinitions,
  DEFAULT_VARIANT_POWER_LEVELS,
} from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/class-variants.ts";

// Monta as classes variantes a partir das básicas: o que a variante não
// define vem da classe básica ("como o X básico").
export function createClassVariants(
  baseClasses: Readonly<Record<string, CharacterClass>>,
): Record<string, CharacterClass> {
  return Object.fromEntries(
    classVariantDefinitions.map((definition) => {
      // Toda variante aponta para uma classe básica do catálogo.
      const base = baseClasses[definition.baseClassId]!;
      const skillsSource = definition.trainedSkillsFrom
        ? baseClasses[definition.trainedSkillsFrom]
        : null;

      return [
        definition.id,
        {
          ...base,
          ...definition,
          hitPoints: definition.hitPoints || base.hitPoints,
          mana: definition.mana || base.mana,
          trainedSkills:
            definition.trainedSkills ||
            skillsSource?.trainedSkills ||
            base.trainedSkills,
          proficiencies: definition.proficiencies || base.proficiencies,
          classPowerLevels:
            definition.classPowerLevels || DEFAULT_VARIANT_POWER_LEVELS,
          variant: true,
        },
      ];
    }),
  );
}

export function getBaseClassId(
  classId: string,
  classes: Readonly<Record<string, CharacterClass>>,
) {
  return classes[classId]?.baseClassId || classId;
}

// Classe cujas regras de devoção valem para `classId`: a própria classe, a
// classe básica de uma variante ou `null` quando a variante não admite
// devoção (Usurpador).
export function getDevotionClassId(
  classId: string,
  classes: Readonly<Record<string, CharacterClass>>,
) {
  const definition = classes[classId];

  if (definition?.noDevotion) {
    return null;
  }

  return definition?.baseClassId || classId;
}
