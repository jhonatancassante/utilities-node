import { classes } from "@/features/character-sheet/lib/rules/data/classes.js";
import {
  classProgressions,
  getClassLevelFeatures,
} from "@/features/character-sheet/lib/rules/data/class-progressions.js";

describe("features/character-sheet/lib/rules/data/class-progressions.js", () => {
  describe("classProgressions", () => {
    test("Existe uma progressão para cada classe do catálogo", () => {
      expect(Object.keys(classProgressions).sort()).toEqual(
        Object.keys(classes).sort(),
      );
    });
  });

  describe(".getClassLevelFeatures()", () => {
    test("Concede a escolha de poder de classe a partir do 2º nível", () => {
      expect(getClassLevelFeatures("barbarian", 1).classPowerChoice).toBe(
        false,
      );
      expect(getClassLevelFeatures("barbarian", 2).classPowerChoice).toBe(true);
      expect(getClassLevelFeatures("barbarian", 20).classPowerChoice).toBe(
        true,
      );
    });

    test("Retorna as habilidades no nível em que são concedidas", () => {
      expect(getClassLevelFeatures("warrior", 1).features).toContain(
        "special-attack-4",
      );
      expect(getClassLevelFeatures("arcanist", 17).features).toContain(
        "spells-circle-5",
      );
      expect(getClassLevelFeatures("paladin", 20).features).toContain(
        "holy-avenger",
      );
    });

    test("Devolve nome e descrição de todas as habilidades de todos os níveis", () => {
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

    test("Descreve o custo da Fúria do bárbaro", () => {
      const rage = getClassLevelFeatures("barbarian", 6).featureDetails.find(
        ({ id }) => id === "rage-3",
      );

      expect(rage.description).toContain("gastar 2 PM para receber +2");
    });

    test("Rejeita classe inválida", () => {
      expect(() => getClassLevelFeatures("unknown", 1)).toThrow();
    });

    test("Rejeita nível inválido", () => {
      expect(() => getClassLevelFeatures("warrior", 21)).toThrow();
    });
  });
});
