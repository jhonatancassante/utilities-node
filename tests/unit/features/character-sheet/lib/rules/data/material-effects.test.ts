import { materialEffects } from "@/features/character-sheet/lib/rules/data/material-effects.js";
import { specialMaterials } from "@/features/character-sheet/lib/rules/data/special-materials.js";

describe("features/character-sheet/lib/rules/data/material-effects.js", () => {
  describe("materialEffects", () => {
    test("Cada material especial tem efeitos e vice-versa", () => {
      expect(Object.keys(materialEffects).sort()).toEqual(
        specialMaterials.map(({ id }) => id).sort(),
      );
    });
  });
});
