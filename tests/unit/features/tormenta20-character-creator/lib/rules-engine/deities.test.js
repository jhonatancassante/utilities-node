import { classes } from "@/features/tormenta20-character-creator/lib/rules-engine/data/classes.js";
import { deities } from "@/features/tormenta20-character-creator/lib/rules-engine/data/deities.js";
import { grantedPowers } from "@/features/tormenta20-character-creator/lib/rules-engine/data/granted-powers.js";
import { races } from "@/features/tormenta20-character-creator/lib/rules-engine/data/races.js";
import { weapons } from "@/features/tormenta20-character-creator/lib/rules-engine/data/weapons.js";

describe("catálogo de divindades de Tormenta20", () => {
  test("contém as 20 divindades com dados válidos de devoção", () => {
    const entries = Object.values(deities);
    const weaponIds = new Set(weapons.map(({ id }) => id));

    expect(entries).toHaveLength(20);
    expect(new Set(entries.map(({ id }) => id)).size).toBe(entries.length);

    for (const deity of entries) {
      expect(deity.obligationsAndRestrictions.trim().length).toBeGreaterThan(0);
      expect(["positive", "negative", "any"]).toContain(deity.energy);
      expect(deity.grantedPowers.length).toBeGreaterThan(0);
      expect(
        deity.grantedPowers.every((powerId) =>
          Object.hasOwn(grantedPowers, powerId),
        ),
      ).toBe(true);
      expect(
        deity.favoredWeapon === null ||
          deity.favoredWeapon === "any" ||
          weaponIds.has(deity.favoredWeapon),
      ).toBe(true);

      expect(
        deity.allowedRaces === "any" ||
          (Array.isArray(deity.allowedRaces) &&
            deity.allowedRaces.every((raceId) => Object.hasOwn(races, raceId))),
      ).toBe(true);
      expect(
        !deity.allowedRaceLineages ||
          deity.allowedRaces.includes("suraggel"),
      ).toBe(true);
      expect(
        !deity.allowedRaceLineages || deity.allowedRaceLineages.length > 0,
      ).toBe(true);
      expect(
        !deity.allowedRaceLineages ||
          deity.allowedRaceLineages.every((lineage) =>
            ["aggelus", "sulfure"].includes(lineage),
          ),
      ).toBe(true);

      expect(
        deity.allowedClasses === "any" ||
          (Array.isArray(deity.allowedClasses) &&
            deity.allowedClasses.every((classId) =>
              Object.hasOwn(classes, classId),
            )),
      ).toBe(true);
    }
  });

  test("mantém as restrições especiais de Lena e Thwor", () => {
    expect(deities.lena.restrictions).toMatchObject({
      clericMustHaveGivenBirth: true,
    });
    expect(deities.thwor.specialDevoteeGroup).toBe("duyshidakk");
  });
});
