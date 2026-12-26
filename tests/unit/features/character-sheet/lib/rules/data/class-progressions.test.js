import {
  classProgressions,
  getClassLevelFeatures,
} from "@/features/character-sheet/lib/rules/data/class-progressions.js";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.js";

describe("features/character-sheet/lib/rules/data/class-progressions.js", () => {
  describe("classProgressions", () => {
    test("Existe uma progressão para cada classe do catálogo", () => {
      expect(Object.keys(classProgressions).sort()).toEqual(
        Object.keys(classes).sort(),
      );
    });
  });

  describe(".getClassLevelFeatures()", () => {
    test("Com poder de classe a partir do 2º nível", () => {
      expect(getClassLevelFeatures("barbarian", 1).classPowerChoice).toBe(
        false,
      );
      expect(getClassLevelFeatures("barbarian", 2).classPowerChoice).toBe(true);
    });

    test("Com variante que só recebe poderes em alguns níveis", () => {
      expect(getClassLevelFeatures("vassal", 4).classPowerChoice).toBe(true);
      expect(getClassLevelFeatures("vassal", 5).classPowerChoice).toBe(false);
    });

    test("Com habilidade só no nível em que é concedida", () => {
      expect(getClassLevelFeatures("warrior", 1).features).toContain(
        "special-attack-4",
      );
      expect(getClassLevelFeatures("warrior", 2).features).not.toContain(
        "special-attack-4",
      );
    });

    test("Com nome e descrição de todas as habilidades", () => {
      for (const [classId, progression] of Object.entries(classProgressions)) {
        for (const [level, featureIds] of Object.entries(
          progression.featuresByLevel,
        )) {
          const { featureDetails } = getClassLevelFeatures(
            classId,
            Number(level),
          );

          expect(featureDetails.map(({ id }) => id)).toEqual(featureIds);
          for (const { name, description } of featureDetails) {
            expect(name.trim().length).toBeGreaterThan(0);
            expect(description.trim().length).toBeGreaterThan(0);
          }
        }
      }
    });

    test("Com classe inexistente", () => {
      expect(() => getClassLevelFeatures("unknown", 1)).toThrow(
        "Progressão de classe não encontrada: unknown.",
      );
    });

    test("Com nível fora da faixa", () => {
      for (const level of [0, 21, 1.5]) {
        expect(() => getClassLevelFeatures("warrior", level)).toThrow(
          "O nível de classe deve estar entre 1 e 20.",
        );
      }
    });
  });
});
