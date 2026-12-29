import { generalPowers } from "@/features/character-sheet/lib/rules/data/general-powers.js";
import { races } from "@/features/character-sheet/lib/rules/data/races.js";
import { tormentaPowers } from "@/features/character-sheet/lib/rules/data/tormenta-powers.js";

describe("features/character-sheet/lib/rules/data/general-powers.js", () => {
  describe("generalPowers", () => {
    test("Raças citadas em pré-requisitos existem", () => {
      const raceIds = (requirement) => [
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
