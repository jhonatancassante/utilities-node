import {
  heroesClassDevotees,
  heroesRaceDevotees,
} from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/heroes-devotees.js";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.js";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.js";
import { races } from "@/features/character-sheet/lib/rules/data/races.js";
import { weapons } from "@/features/character-sheet/lib/rules/data/weapons.js";

const entries = Object.values(deities);
const weaponIds = new Set(weapons.map(({ id }) => id));

describe("features/character-sheet/lib/rules/data/deities.js", () => {
  describe("deities", () => {
    test("Toda divindade tem obrigações, energia e ao menos um poder concedido", () => {
      for (const deity of entries) {
        expect(deity.obligationsAndRestrictions.trim().length).toBeGreaterThan(
          0,
        );
        expect(["positive", "negative", "any"]).toContain(deity.energy);
        expect(deity.grantedPowers.length).toBeGreaterThan(0);
      }
    });

    test("Arma preferida é nula, livre ou uma arma do catálogo", () => {
      for (const { favoredWeapon } of entries) {
        expect(
          favoredWeapon === null ||
            favoredWeapon === "any" ||
            weaponIds.has(favoredWeapon),
        ).toBe(true);
      }
    });

    test("Raças e classes permitidas existem no catálogo", () => {
      for (const { allowedRaces, allowedClasses } of entries) {
        expect(
          allowedRaces === "any" ||
            allowedRaces.every(
              (raceId) =>
                Object.hasOwn(races, raceId) ||
                Object.hasOwn(heroesRaceDevotees, raceId),
            ),
        ).toBe(true);
        expect(
          allowedClasses === "any" ||
            allowedClasses.every(
              (classId) =>
                Object.hasOwn(classes, classId) ||
                Object.hasOwn(heroesClassDevotees, classId),
            ),
        ).toBe(true);
      }
    });

    test("Linhagens permitidas só aparecem para suraggel e são válidas", () => {
      for (const deity of entries.filter(
        (entry) => entry.allowedRaceLineages,
      )) {
        expect(deity.allowedRaces).toContain("suraggel");
        expect(deity.allowedRaceLineages.length).toBeGreaterThan(0);
        expect(
          deity.allowedRaceLineages.every((lineage) =>
            ["aggelus", "sulfure"].includes(lineage),
          ),
        ).toBe(true);
      }
    });

    test("Lena e Marah não lançam Arma Espiritual e não têm arma preferida", () => {
      for (const id of ["lena", "marah"]) {
        expect(deities[id]).toMatchObject({
          favoredWeapon: null,
          cannotCastSpiritualWeapon: true,
        });
      }
    });

    test("Mantém as restrições especiais de Lena e Thwor", () => {
      expect(deities.lena.restrictions).toMatchObject({
        clericMustHaveGivenBirth: true,
      });
      expect(deities.thwor.specialDevoteeGroup).toBe("duyshidakk");
    });
  });
});
