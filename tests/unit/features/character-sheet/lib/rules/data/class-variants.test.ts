import {
  createClassVariants,
  getBaseClassId,
  getDevotionClassId,
} from "@/features/character-sheet/lib/rules/data/class-variants.ts";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";

describe("features/character-sheet/lib/rules/data/class-variants.ts", () => {
  describe(".createClassVariants()", () => {
    test("Com dados herdados e próprios da variante", () => {
      const variants = createClassVariants(classes);
      expect(variants.hermit).toMatchObject({
        id: "hermit",
        baseClassId: "druid",
        variant: true,
        hitPoints: expect.any(Object),
        trainedSkills: expect.any(Object),
      });
      const inherited = Object.values(variants).filter(
        ({ proficiencies, baseClassId }) =>
          proficiencies === classes[baseClassId!]!.proficiencies,
      );
      expect(inherited.length).toBeGreaterThan(0);
      expect(inherited.length).toBeLessThan(Object.keys(variants).length);
    });
  });

  describe(".getBaseClassId()", () => {
    test("Com variante, classe básica e classe desconhecida", () => {
      expect(getBaseClassId("hermit", classes)).toBe("druid");
      expect(getBaseClassId("druid", classes)).toBe("druid");
      expect(getBaseClassId("nada", classes)).toBe("nada");
    });
  });

  describe(".getDevotionClassId()", () => {
    test("Com variante devota, variante sem devoção e classe básica", () => {
      expect(getDevotionClassId("hermit", classes)).toBe("druid");
      expect(getDevotionClassId("saint", classes)).toBe("paladin");
      expect(getDevotionClassId("usurper", classes)).toBeNull();
      expect(getDevotionClassId("fighter", classes)).toBe("fighter");
    });
  });
});
