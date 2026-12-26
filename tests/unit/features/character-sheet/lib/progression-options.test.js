import { extraPowerOptions } from "@/features/character-sheet/lib/progression-options.js";
import {
  AUTOMATON_TYPES,
  GENERAL_PARTNER_TYPES,
} from "@/features/character-sheet/lib/rules/partners.js";

describe("features/character-sheet/lib/progression-options.js", () => {
  describe("extraPowerOptions", () => {
    test("Todo tipo de autômato e de parceiro oferecido é aceito pelas regras, e vice-versa", () => {
      const idsOf = (powerId) =>
        extraPowerOptions[powerId].options.map(([id]) => id).sort();

      expect(idsOf("automaton")).toEqual(Object.keys(AUTOMATON_TYPES).sort());
      expect(idsOf("parceiro")).toEqual(
        Object.keys(GENERAL_PARTNER_TYPES).sort(),
      );
    });
  });
});
