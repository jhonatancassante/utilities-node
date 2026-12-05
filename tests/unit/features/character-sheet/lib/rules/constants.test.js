import {
  ARCANIST_PATH_LABELS,
  ATTRIBUTE_IDS,
  ATTRIBUTE_LABELS,
  ATTRIBUTE_POINT_BUY_COSTS,
  CHARACTER_TIERS,
  SPELL_SCHOOL_IDS,
  SPELLCASTING_CLASS_IDS,
} from "@/features/character-sheet/lib/rules/constants.js";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.js";
import { spellcastingRules } from "@/features/character-sheet/lib/rules/data/spellcasting.js";
import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.js";

describe("features/character-sheet/lib/rules/constants.js", () => {
  describe("Atributos", () => {
    test("Todo atributo tem rótulo e o custo de compra vem do catálogo", () => {
      expect(ATTRIBUTE_IDS).toHaveLength(6);
      expect(Object.keys(ATTRIBUTE_LABELS).sort()).toEqual(
        [...ATTRIBUTE_IDS].sort(),
      );
      expect(ATTRIBUTE_POINT_BUY_COSTS).toEqual({
        "-1": -1,
        0: 0,
        1: 1,
        2: 2,
        3: 4,
        4: 7,
      });
    });
  });

  describe("Magia", () => {
    test("Classes conjuradoras têm regras de conjuração e existem no catálogo", () => {
      for (const classId of SPELLCASTING_CLASS_IDS) {
        expect(classes[classId]).toBeDefined();
        expect(spellcastingRules[classId]).toBeDefined();
      }
    });

    test("Toda escola usada pelas magias está nas constantes e vice-versa", () => {
      const usedSchools = [...new Set(spells.map(({ school }) => school))];

      expect([...SPELL_SCHOOL_IDS].sort()).toEqual(usedSchools.sort());
    });

    test("Os caminhos do Arcanista coincidem com os do catálogo da classe", () => {
      expect(Object.keys(ARCANIST_PATH_LABELS).sort()).toEqual(
        Object.keys(classes.arcanist.magicPaths).sort(),
      );
      expect(Object.keys(ARCANIST_PATH_LABELS).sort()).toEqual(
        Object.keys(spellcastingRules.arcanist.paths).sort(),
      );
    });
  });

  describe("Patamares", () => {
    test("Cobrem os níveis de 1 a 20 sem lacunas ou sobreposições", () => {
      expect(CHARACTER_TIERS[0].minLevel).toBe(1);
      expect(CHARACTER_TIERS.at(-1).maxLevel).toBe(20);

      CHARACTER_TIERS.slice(1).forEach((tier, index) => {
        expect(tier.minLevel).toBe(CHARACTER_TIERS[index].maxLevel + 1);
      });
    });
  });
});
