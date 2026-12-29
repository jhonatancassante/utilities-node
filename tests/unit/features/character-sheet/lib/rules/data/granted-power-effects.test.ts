import { grantedPowerEffects } from "@/features/character-sheet/lib/rules/data/granted-power-effects.ts";
import { grantedPowers } from "@/features/character-sheet/lib/rules/data/granted-powers.ts";

describe("features/character-sheet/lib/rules/data/granted-power-effects.ts", () => {
  describe("grantedPowerEffects", () => {
    test("Todo efeito pertence a um poder concedido existente", () => {
      expect(
        Object.keys(grantedPowerEffects).filter((id) => !grantedPowers[id]),
      ).toEqual([]);
    });
  });
});
