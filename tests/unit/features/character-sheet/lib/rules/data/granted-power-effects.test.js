import { grantedPowerEffects } from "@/features/character-sheet/lib/rules/data/granted-power-effects.js";
import { grantedPowers } from "@/features/character-sheet/lib/rules/data/granted-powers.js";

describe("features/character-sheet/lib/rules/data/granted-power-effects.js", () => {
  describe("grantedPowerEffects", () => {
    test("Todo efeito pertence a um poder concedido existente", () => {
      expect(
        Object.keys(grantedPowerEffects).filter((id) => !grantedPowers[id]),
      ).toEqual([]);
    });
  });
});
