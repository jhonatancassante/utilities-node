import * as descriptions from "@/features/character-sheet/lib/rules/data/choice-descriptions.ts";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.ts";
import { origins } from "@/features/character-sheet/lib/rules/data/origins.ts";
import { racesWithFeatureDetails } from "@/features/character-sheet/lib/rules/data/races.ts";

const ids: Record<string, string[]> = {
  raceDescriptions: Object.keys(racesWithFeatureDetails),
  raceDrawbacks: Object.values(racesWithFeatureDetails).flatMap(
    ({ featureDetails }) => featureDetails.map(({ id }) => id),
  ),
  classDescriptions: Object.keys(classes),
  originDescriptions: origins.map(({ id }) => id),
  deityDescriptions: Object.keys(deities),
};

// A falta de descrição é coberta por `choice-guide.test.ts`.
describe("features/character-sheet/lib/rules/data/choice-descriptions.ts", () => {
  describe.each(Object.keys(ids))("%s", (name) => {
    test("Só com ids que existem no catálogo", () => {
      expect(ids[name]).toEqual(
        expect.arrayContaining(
          Object.keys(descriptions[name as keyof typeof descriptions]),
        ),
      );
    });
  });
});
