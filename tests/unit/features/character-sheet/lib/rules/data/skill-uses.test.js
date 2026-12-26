import {
  getSkillUses,
  skillUses,
} from "@/features/character-sheet/lib/rules/data/skill-uses.js";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.js";

describe("features/character-sheet/lib/rules/data/skill-uses.js", () => {
  describe("skillUses", () => {
    test("Perícias com usos e catálogo de perícias coincidem", () => {
      expect(Object.keys(skillUses).sort()).toEqual(Object.keys(skills).sort());
    });
  });

  describe(".getSkillUses()", () => {
    test("Com perícia desconhecida", () => {
      expect(getSkillUses("nope")).toEqual([]);
    });
  });
});
