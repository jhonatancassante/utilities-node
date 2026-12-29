import {
  heroesClassDevotees,
  heroesRaceDevotees,
} from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/heroes-devotees.ts";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.ts";
import { grantedPowers } from "@/features/character-sheet/lib/rules/data/granted-powers.ts";
import { races } from "@/features/character-sheet/lib/rules/data/races.ts";
import { weapons } from "@/features/character-sheet/lib/rules/data/weapons.ts";
import type { Requirement } from "@/features/character-sheet/lib/rules/choices.ts";

const entries = Object.values(deities);

// O catálogo é montado de três livros mais as listas de devotos de Heróis de
// Arton: um id errado deixaria a divindade sem devoto, arma ou poder.
describe("features/character-sheet/lib/rules/data/deities.ts", () => {
  describe("deities", () => {
    test("Soma os devotos de Heróis de Arton sem mexer em quem aceita todos", () => {
      expect(deities.allihanna!.allowedClasses).toContain("trainer");
      expect(deities.allihanna!.allowedRaces).toContain("duende");
      expect(deities.khalmyr!.allowedClasses).not.toContain("trainer");
      expect(deities.aharadak!.allowedClasses).toBe("any");
    });

    test("Com arma preferida, raças, classes e linhagens que existem", () => {
      const weaponIds = new Set(weapons.map(({ id }) => id));
      const broken = entries.flatMap((deity) => [
        ...[deity.favoredWeapon]
          .filter((id) => id && id !== "any" && !weaponIds.has(id))
          .map((id) => `${deity.id}: arma ${id}`),
        ...[deity.allowedRaces]
          .flat()
          .filter(
            (id) =>
              id !== "any" && !(id in races) && !(id in heroesRaceDevotees),
          )
          .map((id) => `${deity.id}: raça ${id}`),
        ...[deity.allowedClasses]
          .flat()
          .filter(
            (id) =>
              id !== "any" && !(id in classes) && !(id in heroesClassDevotees),
          )
          .map((id) => `${deity.id}: classe ${id}`),
        ...(deity.allowedRaceLineages || [])
          .filter(
            (id) =>
              !(races.suraggel!.choices!.lineage as string[]).includes(id) ||
              !deity.allowedRaces.includes("suraggel"),
          )
          .map((id) => `${deity.id}: linhagem ${id}`),
      ]);

      expect(broken).toEqual([]);
    });

    test("Com poderes concedidos que existem e citam a própria divindade", () => {
      const deityIdsOf = (requirement: Requirement): string[] =>
        [requirement.all, requirement.any].some(Boolean)
          ? (requirement.all || requirement.any)!.flatMap(deityIdsOf)
          : ([requirement.deity].filter(Boolean) as string[]);
      const listed = entries.flatMap(({ id, grantedPowers: powerIds }) =>
        powerIds.map((powerId) => `${id}: ${powerId}`),
      );
      const required = Object.values(grantedPowers).flatMap((power) =>
        deityIdsOf(power.requirements!).map((id) => `${id}: ${power.id}`),
      );

      expect(entries.filter((deity) => !deity.grantedPowers.length)).toEqual(
        [],
      );
      expect([...listed].sort()).toEqual([...required].sort());
    });
  });
});
