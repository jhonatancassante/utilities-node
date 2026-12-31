import {
  resolveSummaryAttributes,
  type ProgressionSummary,
} from "@/features/character-sheet/lib/creation-view.ts";
import {
  initialDraft,
  type CharacterDraft,
} from "@/features/character-sheet/lib/rules/creation-draft.ts";
import { generalPowers } from "@/features/character-sheet/lib/rules/data/general-powers.ts";
import { makeSheetCharacter } from "@/tests/fixtures/sheet-character.ts";

const complete = {
  strength: 1,
  dexterity: 0,
  constitution: 2,
  intelligence: 0,
  wisdom: 3,
  charisma: -1,
};

describe("features/character-sheet/lib/creation-view.ts", () => {
  describe(".resolveSummaryAttributes()", () => {
    test("Prefere os atributos da evolução quando estão completos", () => {
      const evolved = { ...complete, strength: 2 };

      expect(resolveSummaryAttributes(evolved, complete)).toBe(evolved);
    });

    test("Ignora o objeto vazio devolvido pela evolução de uma criação inválida", () => {
      expect(resolveSummaryAttributes({}, complete)).toBe(complete);
    });

    test("Devolve nulo quando nenhum conjunto está completo", () => {
      expect(
        resolveSummaryAttributes({}, undefined, { strength: 1 }),
      ).toBeNull();
    });
  });

  describe(".buildCreationView()", () => {
    test("Com um poder já escolhido em outra fonte, bloqueia a repetição", () => {
      const isDisabled = (powerId: string, source: string) => {
        const { view } = makeSheetCharacter({ versatilityPower: powerId });

        return view.getPowerOptions([generalPowers[powerId]!], source)[0]!
          .disabled;
      };

      expect(isDisabled("esquiva", "agePower")).toBe(true);
      expect(isDisabled("esquiva", "versatilityPower")).toBe(false);
      expect(isDisabled("foco-em-arma", "agePower")).toBe(false);
    });

    test("Com a perícia da classe e os bônus da raça, libera o poder da origem", () => {
      const getMissing = (changes: Partial<CharacterDraft>) =>
        makeSheetCharacter({
          raceId: "human",
          classId: "warrior",
          originId: "soldier",
          baseAttributes: { ...initialDraft.baseAttributes, dexterity: 1 },
          attributeMethod: "free",
          classSkills: [],
          intelligenceSkills: [],
          versatilitySkills: [],
          ...changes,
        }).view.getPowerOptions(
          [generalPowers["estilo-de-duas-armas"]!],
          "combatPower",
        )[0]!.missingRequirements;

      expect(getMissing({ flexibleAttributes: [] })).toHaveLength(2);
      expect(
        getMissing({
          classSkillGroupSelections: { 0: "fight" },
          flexibleAttributes: ["strength", "dexterity", "constitution"],
        }),
      ).toEqual([]);
    });

    test("Com uma variante de classe devota, pede dois poderes concedidos", () => {
      const deityPowerCount = (classId: string) =>
        makeSheetCharacter({ classId, deityId: "allihanna" }).view
          .deityPowerCount;

      expect(deityPowerCount("druid")).toBe(2);
      expect(deityPowerCount("hermit")).toBe(2);
      expect(deityPowerCount("warrior")).toBe(1);
    });

    test("Com uma perícia já escolhida em outra fonte, bloqueia só nas demais", () => {
      const { view } = makeSheetCharacter();

      expect(view.getUnavailableSkillIds("classSkills")).toContain("stealth");
      expect(view.getUnavailableSkillIds("intelligenceSkills")).not.toContain(
        "stealth",
      );
      expect(view.intelligenceOptions.map(({ id }) => id)).not.toContain(
        "diplomacy",
      );
    });

    test("Com dois Ofícios, o bônus racial do kliren vale só para o escolhido", () => {
      const { view } = makeSheetCharacter({
        raceId: "kliren",
        flexibleAttributes: [],
        raceSelections: { vanguardCraftSpecialization: "Armeiro" },
        versatilitySkills: [],
        racialSkills: ["craft"],
        classSkills: ["craft", "perception"],
        skillSpecializations: {
          racialSkills: "armeiro",
          classSkills: "alquimista",
        },
      });
      const [armorer, alchemist] = view.skillSummaryRows.filter(({ id }) =>
        id.startsWith("craft-"),
      );

      expect(armorer!.name).toBe("Ofício (Armeiro)");
      expect(armorer!.score! - alchemist!.score!).toBe(2);
    });

    test("Com a evolução calculada, o bônus do kliren não se repete nos outros Ofícios", () => {
      const { view } = makeSheetCharacter({
        raceId: "kliren",
        flexibleAttributes: [],
        raceSelections: { vanguardCraftSpecialization: "Armeiro" },
        versatilitySkills: [],
        racialSkills: ["craft"],
        classSkills: ["craft", "perception"],
        skillSpecializations: {
          racialSkills: "armeiro",
          classSkills: "alquimista",
        },
        progressionSummary: { skillScores: { craft: 7 } },
      });

      expect(
        view.summarySkillRows
          .filter(({ id }) => id.startsWith("craft-"))
          .map(({ score }) => score),
      ).toEqual([9, 7]);
    });

    test("A carga e o deslocamento vêm da evolução e, sem ela, da criação", () => {
      const { view, validation } = makeSheetCharacter();
      const progressionSummary = {
        equipmentLoad: { carryingCapacity: 24, useWarnings: [] },
        stats: { movement: { land: 12 } },
      } as unknown as ProgressionSummary;
      const { view: evolved } = makeSheetCharacter({ progressionSummary });

      expect(view.summaryEquipmentLoad).toBe(validation.equipmentLoad);
      expect(view.summaryMovement).toBe(validation.derivedStats!.movement);
      expect(evolved.summaryEquipmentLoad).toBe(
        progressionSummary.equipmentLoad,
      );
      expect(evolved.summaryMovement).toBe(progressionSummary.stats!.movement);
    });
  });
});
