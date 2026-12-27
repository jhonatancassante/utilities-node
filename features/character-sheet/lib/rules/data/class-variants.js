import {
  classVariantDefinitions,
  DEFAULT_VARIANT_POWER_LEVELS,
} from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/class-variants.js";

// Monta as classes variantes a partir das básicas: o que a variante não
// define vem da classe básica ("como o X básico").
export function createClassVariants(baseClasses) {
  return Object.fromEntries(
    classVariantDefinitions.map((definition) => {
      const base = baseClasses[definition.baseClassId];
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

export function getBaseClassId(classId, classes) {
  return classes[classId]?.baseClassId || classId;
}

// Classe cujas regras de devoção valem para `classId`: a própria classe, a
// classe básica de uma variante ou `null` quando a variante não admite
// devoção (Usurpador).
export function getDevotionClassId(classId, classes) {
  const definition = classes[classId];

  if (definition?.noDevotion) {
    return null;
  }

  return definition?.baseClassId || classId;
}
