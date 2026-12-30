import {
  getSelectedSkillIds,
  isPowerRepeatable,
} from "@/features/character-sheet/lib/rules/creation-selections.ts";

describe("features/character-sheet/lib/rules/creation-selections.ts", () => {
  describe(".getSelectedSkillIds()", () => {
    const draft = {
      racialSkills: ["stealth"],
      classSkills: ["fight", "craft"],
      intelligenceSkills: ["mysticism"],
      originSkills: ["stealth"],
      classSkillGroupSelections: { group: "religion", empty: "" },
      originSpecialSelections: { gameMasterSkill: "nobility" },
      raceSelections: {
        posthumousMemory: { type: "trained-skill", id: "war" },
      },
    };

    test("Reúne perícias de todas as fontes, sem repetir e sem Ofício genérico", () => {
      expect(getSelectedSkillIds(draft, null, ["athletics"]).sort()).toEqual([
        "athletics",
        "fight",
        "mysticism",
        "nobility",
        "religion",
        "stealth",
        "war",
      ]);
    });

    test("Ignora a fonte excluída", () => {
      expect(getSelectedSkillIds(draft, "classSkills")).not.toContain("fight");
    });

    test("Funciona com um rascunho vazio", () => {
      expect(getSelectedSkillIds({}, null)).toEqual([]);
    });

    test("Ignora memória póstuma que não é perícia", () => {
      expect(
        getSelectedSkillIds(
          { raceSelections: { posthumousMemory: { type: "power", id: "x" } } },
          null,
        ),
      ).toEqual([]);
    });
  });

  describe(".isPowerRepeatable()", () => {
    test("Reconhece poderes repetíveis e não repetíveis", () => {
      expect(isPowerRepeatable("foco-em-arma")).toBe(true);
      expect(isPowerRepeatable("esquiva")).toBe(false);
      expect(isPowerRepeatable("inexistente")).toBe(false);
    });
  });
});
