import { classes } from "@/features/character-sheet/lib/rules/data/classes.js";
import { classPowers } from "@/features/character-sheet/lib/rules/data/class-powers/index.js";
import { SOURCE_GODS_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.js";
import { spellcastingRules } from "@/features/character-sheet/lib/rules/data/spellcasting.js";
import { grantedPowers } from "@/features/character-sheet/lib/rules/data/granted-powers.js";
import { evaluateClassPowerRequirements } from "@/features/character-sheet/lib/rules/class-powers.js";
import { getCharacterClassProgression } from "@/features/character-sheet/lib/rules/progression.js";
import { raceHasCreationChoices } from "@/features/character-sheet/lib/rules/choices.js";
import { getCreationSteps } from "@/features/character-sheet/lib/creation-steps.js";
import { toCraftSkillIds } from "@/features/character-sheet/lib/rules/craft.js";

const powerById = (id) => classPowers.friar.find((power) => power.id === id);

describe("features/character-sheet/lib/rules (classe Frade)", () => {
  test("dados da classe conferem com Deuses de Arton, p. 39", () => {
    expect(classes.friar).toMatchObject({
      name: "Frade",
      source: SOURCE_GODS_OF_ARTON,
      hitPoints: { initial: 12, perLevel: 3 },
      mana: { perLevel: 6, attribute: "wisdom" },
      proficiencies: [],
    });
    expect(classes.friar.trainedSkills.fixed).toEqual(["religion", "will"]);
    expect(classes.friar.trainedSkills.choose).toBe(4);
    expect(classes.friar.trainedSkills.chooseFrom).toHaveLength(15);
  });

  test("conjura magias divinas como o clérigo", () => {
    expect(spellcastingRules.friar).toMatchObject({
      type: "divine",
      attribute: "wisdom",
      circleLevels: spellcastingRules.cleric.circleLevels,
      learning: spellcastingRules.cleric.learning,
    });
  });

  test("progressão: habilidades e círculos por nível", () => {
    const at = (level) =>
      getCharacterClassProgression({ friar: level })[0] ||
      getCharacterClassProgression({ friar: level });
    const features = (level) => {
      const result = getCharacterClassProgression({ friar: level });
      const entry = Array.isArray(result) ? result[result.length - 1] : result;

      return entry.classFeatures;
    };

    expect(at(1)).toBeDefined();
    expect(features(1)).toEqual(
      expect.arrayContaining(["faithful-devotee", "erudition"]),
    );
    expect(features(2)).toContain("versicle");
    expect(features(5)).toContain("faith-gift");
    expect(features(20)).toContain("hallowed-ground");
  });

  test("todos os poderes têm origem Deuses de Arton e ids únicos", () => {
    const ids = classPowers.friar.map(({ id }) => id);

    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toHaveLength(29);
    expect(
      classPowers.friar.every(({ source }) => source === SOURCE_GODS_OF_ARTON),
    ).toBe(true);
  });

  test("pré-requisitos de poderes: magia, ofício e nível", () => {
    expect(
      evaluateClassPowerRequirements(
        "friar",
        powerById("fortifying-blessing"),
        {
          knownSpellIds: ["bencao"],
        },
      ).eligible,
    ).toBe(true);
    expect(
      evaluateClassPowerRequirements(
        "friar",
        powerById("fortifying-blessing"),
        {
          knownSpellIds: [],
        },
      ).missing,
    ).toEqual(["spell:bencao"]);
    expect(
      evaluateClassPowerRequirements("friar", powerById("copyist"), {
        trainedSkills: toCraftSkillIds(["Escriba"]),
      }).eligible,
    ).toBe(true);
    expect(
      evaluateClassPowerRequirements("friar", powerById("copyist"), {
        trainedSkills: [],
      }).eligible,
    ).toBe(false);
    expect(
      evaluateClassPowerRequirements("friar", powerById("psychography"), {
        trainedSkills: ["craft-scribe"],
        classPowerIds: ["copyist"],
        classLevels: { friar: 4 },
      }).eligible,
    ).toBe(false);
  });

  test("Dom da Ressurreição aceita clérigos e frades", () => {
    expect(grantedPowers["dom-da-ressurreicao"].requirements.all[1]).toEqual({
      any: [{ classId: "cleric" }, { classId: "friar" }],
    });
  });
});

describe("features/character-sheet/lib/creation-steps (etapa de raça)", () => {
  test("a etapa some nas raças sem escolhas e fica nas demais", () => {
    const without = [
      "dwarf",
      "dahllan",
      "elf",
      "goblin",
      "hynne",
      "minotaur",
      "orc",
    ];

    for (const raceId of without) {
      expect(raceHasCreationChoices(raceId)).toBe(false);
      expect(getCreationSteps(raceId).map(({ id }) => id)).not.toContain(
        "race",
      );
    }
    for (const raceId of ["human", "lefou", "kliren", "golem", "qareen"]) {
      expect(raceHasCreationChoices(raceId)).toBe(true);
    }
  });
});
