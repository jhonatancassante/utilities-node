import { generalPowers } from "@/features/character-sheet/lib/rules/data/general-powers.ts";
import { races } from "@/features/character-sheet/lib/rules/data/races.ts";
import { tormentaPowers } from "@/features/character-sheet/lib/rules/data/tormenta-powers.ts";
import type { Requirement } from "@/features/character-sheet/lib/rules/choices.ts";

describe("features/character-sheet/lib/rules/data/general-powers.ts", () => {
  describe("generalPowers", () => {
    test("Raças citadas em pré-requisitos existem", () => {
      const raceIds = (requirement?: Requirement): string[] => [
        ...(requirement?.races || []),
        ...(requirement?.notRaces || []),
        ...[...(requirement?.all || []), ...(requirement?.any || [])].flatMap(
          raceIds,
        ),
      ];
      const broken = [
        ...Object.values(generalPowers),
        ...Object.values(tormentaPowers),
      ].flatMap(({ id, requirements }) =>
        // Naidora é id reservado em Deuses de Arton, ainda sem raça própria.
        raceIds(requirements)
          .filter((raceId) => !races[raceId] && raceId !== "naidora")
          .map((raceId) => `${id}: ${raceId}`),
      );
      expect(broken).toEqual([]);
    });
  });
});
