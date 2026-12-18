import {
  applyRaceModifiers,
  getRaceModifierSlots,
} from "@/features/character-sheet/lib/rules/attributes.js";
import { getCreationSteps } from "@/features/character-sheet/lib/creation-steps.js";
import { validateCharacterCreation } from "@/features/character-sheet/lib/rules/creation-validation.js";

const zero = {
  strength: 0,
  dexterity: 0,
  constitution: 0,
  intelligence: 0,
  wisdom: 0,
  charisma: 0,
};

describe("features/character-sheet/lib/rules/attributes.js", () => {
  describe(".getRaceModifierSlots()", () => {
    it("lista os modificadores fixos da raça como vagas", () => {
      expect(getRaceModifierSlots("dwarf")).toEqual([2, 1, -1]);
      expect(getRaceModifierSlots("sylph").length).toBeGreaterThan(0);
    });
  });

  describe(".applyRaceModifiers()", () => {
    it("aplica cada modificador no atributo escolhido", () => {
      expect(
        applyRaceModifiers(zero, "dwarf", {
          openRaces: true,
          openAttributes: ["strength", "charisma", "dexterity"],
        }),
      ).toEqual({ ...zero, strength: 2, charisma: 1, dexterity: -1 });
    });

    it("exige uma escolha por modificador, sem repetir atributo", () => {
      const apply = (openAttributes) => () =>
        applyRaceModifiers(zero, "dwarf", { openRaces: true, openAttributes });

      expect(apply([])).toThrow(/modificadores raciais abertos/);
      expect(apply(["strength", "strength", "wisdom"])).toThrow(
        /mesmo atributo/,
      );
      expect(apply(["strength", "wisdom", "nada"])).toThrow(
        /escolha um atributo/,
      );
    });

    it("sem a regra, os modificadores continuam fixos", () => {
      expect(
        applyRaceModifiers(zero, "dwarf", { openAttributes: ["strength"] }),
      ).toEqual({
        ...zero,
        constitution: 2,
        wisdom: 1,
        dexterity: -1,
      });
    });

    it("usa o conjunto escolhido de raças com linhagem", () => {
      expect(
        applyRaceModifiers(zero, "suraggel", {
          openRaces: true,
          lineage: "aggelus",
          openAttributes: ["strength", "intelligence"],
        }),
      ).toEqual({ ...zero, strength: 2, intelligence: 1 });
    });
  });

  describe(".getCreationSteps()", () => {
    it("mostra a etapa de escolhas da raça quando há o que distribuir", () => {
      const ids = (raceId, options) =>
        getCreationSteps(raceId, options).map(({ id }) => id);

      expect(ids("dwarf")).not.toContain("race");
      expect(ids("dwarf", { openRaces: true })).toContain("race");
    });
  });

  describe(".validateCharacterCreation()", () => {
    it("a validação da criação cobra a distribuição", () => {
      const base = {
        name: "Aventureiro",
        gender: "female",
        raceId: "dwarf",
        classId: "warrior",
        originId: "acolyte",
        attributeMethod: "free",
        baseAttributes: zero,
        openRaces: true,
      };
      const missing = validateCharacterCreation(base);
      const done = validateCharacterCreation({
        ...base,
        openRaceAttributes: ["strength", "charisma", "dexterity"],
      });

      expect(
        missing.errors.some((error) =>
          /modificadores raciais abertos/.test(error),
        ),
      ).toBe(true);
      expect(
        done.errors.filter((error) =>
          /modificadores raciais abertos/.test(error),
        ),
      ).toEqual([]);
      expect(done.attributes.strength).toBe(2);
      expect(done.attributes.constitution).toBe(0);
    });
  });
});
