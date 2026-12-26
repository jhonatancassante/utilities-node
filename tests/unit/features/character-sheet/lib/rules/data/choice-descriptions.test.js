import * as descriptions from "@/features/character-sheet/lib/rules/data/choice-descriptions.js";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.js";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.js";
import { origins } from "@/features/character-sheet/lib/rules/data/origins.js";
import { racesWithFeatureDetails } from "@/features/character-sheet/lib/rules/data/races.js";

const ids = {
  raceDescriptions: Object.keys(racesWithFeatureDetails),
  raceDrawbacks: Object.values(racesWithFeatureDetails).flatMap(
    ({ featureDetails }) => featureDetails.map(({ id }) => id),
  ),
  classDescriptions: Object.keys(classes),
  originDescriptions: origins.map(({ id }) => id),
  deityDescriptions: Object.keys(deities),
};

// A falta de descrição é coberta por `choice-guide.test.js`.
describe("features/character-sheet/lib/rules/data/choice-descriptions.js", () => {
  describe.each(Object.keys(ids))("%s", (name) => {
    test("Só com ids que existem no catálogo", () => {
      expect(ids[name]).toEqual(
        expect.arrayContaining(Object.keys(descriptions[name])),
      );
    });
  });
});
