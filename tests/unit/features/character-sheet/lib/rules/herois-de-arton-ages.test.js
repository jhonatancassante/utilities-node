import {
  applyAgeAttributeModifiers,
  getAgeEffects,
  getAgeExtraLevels,
  getAgeFeatureEntries,
  getAgeOriginBenefitCount,
  getAgeRanges,
  getBlockedAttributeIncreases,
  getRequiredAgeComplications,
  validateAge,
} from "@/features/character-sheet/lib/rules/age.js";
import { getCreationSteps } from "@/features/character-sheet/lib/creation-steps.js";
import { resolveRaceVariant } from "@/features/character-sheet/lib/rules/data/races.js";
import { validateCharacterProgression } from "@/features/character-sheet/lib/rules/progression-validation.js";
import {
  parseCharacterFile,
  serializeCharacter,
} from "@/features/character-sheet/lib/character-file.js";
import { initialDraft } from "@/features/character-sheet/lib/rules/creation-draft.js";
import { validateCharacterCreation } from "@/features/character-sheet/lib/rules/creation-validation.js";

const zero = {
  strength: 0,
  dexterity: 0,
  constitution: 0,
  intelligence: 0,
  wisdom: 0,
  charisma: 0,
};

const baseDraft = {
  name: "Aventureiro",
  gender: "female",
  raceId: "human",
  classId: "warrior",
  originId: "acolyte",
  attributeMethod: "free",
  baseAttributes: { ...zero, strength: 2, constitution: 2 },
  flexibleAttributes: ["strength", "dexterity", "wisdom"],
  classSkills: ["fight", "fortitude"],
};

describe("features/character-sheet/lib/rules/age.js", () => {
  describe(".getAgeRanges()", () => {
    it("calcula as faixas etárias por raça (p. 289)", () => {
      const labels = (raceId) =>
        Object.fromEntries(getAgeRanges(raceId).map((r) => [r.id, r.label]));

      expect(labels("human").adult).toBe("25 a 39 anos");
      expect(labels("dwarf").adult).toBe("50 a 79 anos");
      expect(labels("elf").adult).toBe("125 a 199 anos");
      expect(labels("elf").child).toBe("9 a 12 anos");
      expect(labels("goblin")).toMatchObject({
        child: "6 a 8 anos",
        adolescent: "9 a 12 anos",
        young: "13 a 17 anos",
        adult: "18 a 27 anos",
        mature: "28 a 41 anos",
        old: "42 a 55 anos",
        ancient: "56+ anos",
      });
    });
  });

  describe(".applyAgeAttributeModifiers()", () => {
    it("aplica os modificadores de atributo, níveis e complicações da Tabela 4-2", () => {
      expect(applyAgeAttributeModifiers(zero, "child")).toEqual({
        ...zero,
        strength: -2,
        constitution: -1,
        wisdom: -1,
      });
      expect(applyAgeAttributeModifiers(zero, "ancient")).toEqual({
        ...zero,
        strength: -2,
        dexterity: -2,
        constitution: -2,
      });
      expect(applyAgeAttributeModifiers(zero, "young")).toEqual(zero);
      expect(
        ["young", "mature", "old", "ancient"].map(getAgeExtraLevels),
      ).toEqual([0, 1, 2, 3]);
      expect(
        ["young", "mature", "old", "ancient"].map((id) =>
          getRequiredAgeComplications(id),
        ),
      ).toEqual([0, 2, 3, 4]);
      expect(getRequiredAgeComplications("adult")).toBe(0);
      expect(getRequiredAgeComplications("adult", "esquiva")).toBe(1);
      expect(getAgeOriginBenefitCount("adolescent")).toBe(1);
      expect(getBlockedAttributeIncreases("old")).toEqual([
        "strength",
        "dexterity",
        "constitution",
      ]);
    });
  });

  describe(".getAgeEffects()", () => {
    it("soma os efeitos numéricos da criança, do adolescente e das complicações", () => {
      const child = getAgeEffects({ ageBracket: "child" });

      expect(child.defenseBonus).toBe(2);
      expect(child.skillBonuses).toMatchObject({
        fortitude: 5,
        reflexes: 5,
        will: 5,
      });
      expect(getAgeEffects({ ageBracket: "adolescent" }).additionalMana).toBe(
        3,
      );

      const old = getAgeEffects(
        {
          ageBracket: "old",
          ageComplications: [
            "worn-out",
            "melancholic",
            "slow-down-young-one",
            "grumpy",
          ],
        },
        { level: 3 },
      );

      expect(old.hitPointsPerLevel).toBe(-2);
      expect(old.additionalMana).toBe(-3);
      expect(old.movement).toBe(-3);
      expect(old.skillBonuses.diplomacy).toBe(-5);
      expect(old.skillBonuses.intimidation).toBeUndefined();
    });
  });

  describe(".validateAge()", () => {
    it("valida complicações e o poder de Já Vi Coisas", () => {
      expect(
        validateAge({ ageBracket: "mature", ageComplications: ["worn-out"] }),
      ).toHaveLength(1);
      expect(
        validateAge({
          ageBracket: "mature",
          ageComplications: ["worn-out", "gout"],
        }),
      ).toEqual([]);
      expect(
        validateAge({ ageBracket: "young", ageComplications: ["gout"] }),
      ).toHaveLength(1);
      expect(
        validateAge({ ageBracket: "adult", agePower: "esquiva" }),
      ).toHaveLength(1);
      expect(
        validateAge({
          ageBracket: "adult",
          agePower: "esquiva",
          ageComplications: ["gout"],
        }),
      ).toEqual([]);
      expect(validateAge({ ageBracket: "teen" })).toHaveLength(1);
    });
  });

  describe(".validateCharacterCreation()", () => {
    it("a criança perde a origem e o tamanho; o adolescente escolhe um benefício", () => {
      const young = validateCharacterCreation(baseDraft);
      const child = validateCharacterCreation({
        ...baseDraft,
        originId: "",
        ageBracket: "child",
      });

      expect(young.errors.some((error) => /origem/i.test(error))).toBe(true);
      expect(child.errors.filter((error) => /origem/i.test(error))).toEqual([]);
      expect(child.derivedStats.defense - young.derivedStats.defense).toBe(2);
      expect(child.attributes.strength).toBe(young.attributes.strength - 2);
      expect(
        resolveRaceVariant("human", { ageSmaller: true }).traits.size,
      ).toBe("small");
      expect(
        resolveRaceVariant("sylph", { ageSmaller: true }).traits.size,
      ).toBe("tiny");

      const teen = validateCharacterCreation({
        ...baseDraft,
        ageBracket: "adolescent",
        originSkills: ["medicine"],
        originPowers: [],
      });

      expect(teen.errors.filter((error) => /benefício/i.test(error))).toEqual(
        [],
      );
    });
  });

  describe(".getCreationSteps()", () => {
    it("esconde a etapa de origem para criança", () => {
      const ids = (options) =>
        getCreationSteps("human", options).map(({ id }) => id);

      expect(ids({ ageBracket: "young" })).toContain("origin");
      expect(ids({ ageBracket: "child" })).not.toContain("origin");
    });
  });

  describe(".validateCharacterProgression()", () => {
    it("bloqueia Aumento de Atributo físico para velhos e anciões", () => {
      const common = {
        levels: [
          { classId: "warrior", featureChoices: {} },
          {
            classId: "warrior",
            featureChoices: {},
            power: {
              type: "class",
              id: "attribute-increase",
              options: { attributeId: "strength" },
            },
          },
        ],
        attributes: { ...zero, strength: 2 },
        raceId: "human",
        classChoices: {},
        primaryClassId: "warrior",
      };
      const young = validateCharacterProgression({
        ...common,
        ageBracket: "young",
      });
      const old = validateCharacterProgression({
        ...common,
        ageBracket: "old",
      });
      const isIncreaseError = (error) => /Aumento de Atributo/.test(error);

      expect(old.errors.some((error) => /idade/.test(error))).toBe(true);
      expect(young.errors.some((error) => /idade/.test(error))).toBe(false);
      expect(isIncreaseError("Aumento de Atributo")).toBe(true);
    });
  });

  describe(".getAgeFeatureEntries()", () => {
    it("descreve a faixa etária e as complicações na ficha", () => {
      expect(getAgeFeatureEntries({ ageBracket: "young" })).toEqual([]);

      const entries = getAgeFeatureEntries({
        ageBracket: "mature",
        ageComplications: ["gout", "cough"],
        raceId: "elf",
      });

      expect(entries).toHaveLength(3);
      expect(entries[0].description).toContain("200 a 299 anos");
    });
  });

  describe(".parseCharacterFile()", () => {
    it("exporta, importa e recusa ids de idade desconhecidos", () => {
      const progression = { levels: [{ classId: "warrior" }] };
      const draft = {
        ...initialDraft,
        name: "Veterana",
        ageBracket: "mature",
        ageComplications: ["gout", "cough"],
        openRaces: true,
        openRaceAttributes: ["strength", "", "wisdom"],
        openDevotions: true,
        attributeMethod: "khalmyr",
      };
      const parse = (overrides) =>
        parseCharacterFile(
          serializeCharacter({
            draft: { ...draft, ...overrides },
            progression,
          }),
        );

      expect(parse({}).ok).toBe(true);
      expect(parse({ ageBracket: "zzz" }).ok).toBe(false);
      expect(parse({ ageComplications: ["nope"] }).ok).toBe(false);
      expect(parse({ agePower: "nope" }).ok).toBe(false);
      expect(parse({ openRaceAttributes: ["x"] }).ok).toBe(false);
    });
  });
});
