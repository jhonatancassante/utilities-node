import {
  PARTNER_LEVELS,
  partnerList,
} from "@/features/character-sheet/lib/rules/data/partners.ts";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.ts";

describe("features/character-sheet/lib/rules/data/partners.ts", () => {
  describe("partnerList", () => {
    test("Ids são únicos e os três níveis de poder existem", () => {
      expect(new Set(partnerList.map((p) => p.id)).size).toBe(
        partnerList.length,
      );

      const incomplete = partnerList.filter(
        (p) => !p.name || PARTNER_LEVELS.some((level) => !p.levels?.[level]),
      );

      expect(incomplete.map((p) => p.id)).toEqual([]);
    });

    test("Efeitos citam perícias existentes", () => {
      const unknown = [];

      for (const partner of partnerList) {
        for (const effect of Object.values(partner.effects || {})) {
          for (const skillId of Object.keys(effect.skills || {})) {
            if (!skills[skillId]) {
              unknown.push(`${partner.id}:${skillId}`);
            }
          }
        }
      }

      expect(unknown).toEqual([]);
    });
  });
});
