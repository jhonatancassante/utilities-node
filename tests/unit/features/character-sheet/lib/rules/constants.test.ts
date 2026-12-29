import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";
import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.ts";
import {
  ARCANIST_PATH_LABELS,
  SPELL_SCHOOL_IDS,
  SPELLCASTING_CLASS_IDS,
} from "@/features/character-sheet/lib/rules/constants.ts";
import { spellcastingRules } from "@/features/character-sheet/lib/rules/data/spellcasting.ts";

describe("features/character-sheet/lib/rules/constants.ts", () => {
  describe("SPELLCASTING_CLASS_IDS", () => {
    test("Classes conjuradoras têm regras de conjuração e existem no catálogo", () => {
      for (const classId of SPELLCASTING_CLASS_IDS) {
        expect(classes[classId]).toBeDefined();
        expect(spellcastingRules[classId]).toBeDefined();
      }
    });
  });

  describe("SPELL_SCHOOL_IDS", () => {
    test("Toda escola usada pelas magias está nas constantes e vice-versa", () => {
      const usedSchools = [...new Set(spells.map(({ school }) => school))];

      expect([...SPELL_SCHOOL_IDS].sort()).toEqual(usedSchools.sort());
    });
  });

  describe("ARCANIST_PATH_LABELS", () => {
    test("Os caminhos do Arcanista coincidem com os do catálogo da classe", () => {
      expect(Object.keys(ARCANIST_PATH_LABELS).sort()).toEqual(
        Object.keys(classes.arcanist!.magicPaths!).sort(),
      );
      expect(Object.keys(ARCANIST_PATH_LABELS).sort()).toEqual(
        Object.keys(spellcastingRules.arcanist!.paths!).sort(),
      );
    });
  });
});
