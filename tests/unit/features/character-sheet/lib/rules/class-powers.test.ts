import {
  evaluateClassPowerRequirements,
  getArcanistFamiliarOption,
  getAvailableClassPowers,
  getClassPowerById,
  getDruidWildShapeForm,
  validateClassPowerSelection,
  type ClassPowerCharacter,
} from "@/features/character-sheet/lib/rules/class-powers.ts";
import { toCraftSkillIds } from "@/features/character-sheet/lib/rules/craft.ts";
import type { AttributeModifiers } from "@/features/character-sheet/lib/rules/data/attributes.ts";
import type { WildShapeTier } from "@/features/character-sheet/lib/rules/data/class-powers/druid.ts";

const evaluate = (
  classId: string,
  powerId: string,
  character: ClassPowerCharacter,
) =>
  evaluateClassPowerRequirements(
    classId,
    getClassPowerById(classId, powerId)!,
    character,
  );

describe("features/character-sheet/lib/rules/class-powers.ts", () => {
  describe(".evaluateClassPowerRequirements()", () => {
    test("Com pré-requisito não atendido", () => {
      const result = evaluateClassPowerRequirements(
        "arcanist",
        { requirements: ["attribute:strength:2", "class-level:3"] },
        {
          classLevels: { arcanist: 3 },
          attributes: { strength: -1 },
        },
      );

      expect(result).toEqual({
        eligible: false,
        missing: ["attribute:strength:2"],
      });
    });

    test("Com magia, ofício e nível de frade exigidos", () => {
      expect(
        evaluate("friar", "fortifying-blessing", { knownSpellIds: ["bencao"] })
          .eligible,
      ).toBe(true);
      expect(
        evaluate("friar", "fortifying-blessing", { knownSpellIds: [] }).missing,
      ).toEqual(["spell:bencao"]);
      expect(
        evaluate("friar", "copyist", {
          trainedSkills: toCraftSkillIds(["Escriba"]),
        }).eligible,
      ).toBe(true);
      expect(evaluate("friar", "copyist", { trainedSkills: [] }).eligible).toBe(
        false,
      );
      expect(
        evaluate("friar", "psychography", {
          trainedSkills: ["craft-scribe"],
          classPowerIds: ["copyist"],
          classLevels: { friar: 4 },
        }).eligible,
      ).toBe(false);
    });

    test("Com quantidade mínima de poderes do mesmo prefixo", () => {
      const isEligible = (classPowerIds: string[]) =>
        evaluate("fighter", "combination-master", {
          classLevel: 5,
          classPowerIds,
        }).eligible;
      expect(isEligible(["combo-one-two"])).toBe(false);
      expect(isEligible(["combo-stomach", "combo-knee-kick"])).toBe(true);
    });

    test("Com poder incompatível já escolhido", () => {
      expect(
        evaluate("druid", "mystic-shaman", { classPowerIds: [] }).eligible,
      ).toBe(true);
      expect(
        evaluate("druid", "mystic-shaman", { classPowerIds: ["wild-shape"] })
          .missing,
      ).toEqual(["not-power:wild-shape"]);
    });

    test("Com druida da divindade exigida ou de Arton", () => {
      const missing = (requirement: string, character: ClassPowerCharacter) =>
        evaluateClassPowerRequirements(
          "druid",
          { requirements: [requirement] },
          character,
        ).missing;
      expect(missing("druid-of:tenebra", { deity: "tenebra" })).toEqual([]);
      expect(missing("druid-of:tenebra", { deity: "allihanna" })).toEqual([
        "druid-of:tenebra",
      ]);
      expect(missing("druid-of:arton", { worshipArton: true })).toEqual([]);
      expect(missing("druid-of:arton", { deity: "tenebra" })).toEqual([
        "druid-of:arton",
      ]);
    });

    test("Com linhagem de feiticeiro exigida", () => {
      const power = { requirements: ["bloodline:draconic"] };
      expect(
        evaluateClassPowerRequirements("arcanist", power, {
          bloodlineId: "draconic",
        }).eligible,
      ).toBe(true);
      expect(
        evaluateClassPowerRequirements("arcanist", power, {
          bloodlineId: "fey",
        }).eligible,
      ).toBe(false);
    });

    test("Com pré-requisito desconhecido", () => {
      expect(
        evaluateClassPowerRequirements("bard", { requirements: ["nada"] }, {}),
      ).toEqual({ eligible: false, missing: ["nada"] });
    });
  });

  describe(".getAvailableClassPowers()", () => {
    test("Com outro poder como pré-requisito", () => {
      const options = { classLevel: 8, classPowerIds: ["silver-tongue"] };

      expect(
        getAvailableClassPowers("noble", options).map(({ id }) => id),
      ).toContain("golden-tongue");
      expect(
        getAvailableClassPowers("noble", {
          classLevel: 8,
          classPowerIds: [],
        }).map(({ id }) => id),
      ).not.toContain("golden-tongue");
    });

    test("Com atributo e poder exigidos", () => {
      const base = { classLevel: 10, classPowerIds: ["alchemist-initiate"] };
      const ids = (attributes: AttributeModifiers) =>
        getAvailableClassPowers("inventor", { ...base, attributes }).map(
          ({ id }) => id,
        );

      expect(ids({ intelligence: 3, wisdom: 3 })).toContain("master-alchemist");
      expect(ids({ intelligence: 2, wisdom: 3 })).not.toContain(
        "master-alchemist",
      );
    });

    test("Com nível de classe exigido", () => {
      const ids = (classLevel: number) =>
        getAvailableClassPowers("druid", { classLevel }).map(({ id }) => id);
      expect(ids(18)).toContain("primal-form");
      expect(ids(17)).not.toContain("primal-form");
    });

    test("Com caminho do cavaleiro exigido", () => {
      const ids = (knightPath: string) =>
        getAvailableClassPowers("knight", {
          classLevel: 5,
          classFeatureChoices: { knight: { knightPath } },
        }).map(({ id }) => id);

      expect(ids("mount")).toContain("brave-mount");
      expect(ids("bastion")).not.toContain("brave-mount");
    });

    test("Com divindade excluída do poder", () => {
      const ids = (deity: string | undefined) =>
        getAvailableClassPowers("paladin", { classLevel: 2, deity }).map(
          ({ id }) => id,
        );
      expect(ids("azgher")).toContain("sacred-weapon");
      expect(ids("lena")).not.toContain("sacred-weapon");
      expect(ids(undefined)).not.toContain("sacred-weapon");
    });

    test("Com 1º nível de classe", () => {
      expect(
        getAvailableClassPowers("arcanist", {
          classLevel: 1,
          classPath: "witch",
          trainedSkills: ["craft-alchemist"],
        }),
      ).toEqual([]);
    });

    test("Com classe ausente na multiclasse", () => {
      expect(
        getAvailableClassPowers("arcanist", {
          classLevels: { warrior: 8 },
          classLevel: 8,
        }),
      ).toEqual([]);
    });

    test("Com nível zero da classe na multiclasse", () => {
      expect(
        getAvailableClassPowers("arcanist", {
          classLevels: { warrior: 8, arcanist: 0 },
          classLevel: 8,
        }),
      ).toEqual([]);
    });

    test("Com caminho do arcanista e ofício treinado", () => {
      const powers = getAvailableClassPowers("arcanist", {
        classLevel: 2,
        classPath: "witch",
        trainedSkills: ["craft-alchemist"],
      });

      expect(powers.map(({ id }) => id)).toContain("witch-cauldron");
      expect(powers.map(({ id }) => id)).not.toContain("arcane-scribe");
    });

    test("Com instrumento e treinamento exigidos pela Música", () => {
      expect(
        getAvailableClassPowers("bard", { classLevel: 2 }).map(({ id }) => id),
      ).not.toContain("music-fascinating-ballad");

      expect(
        getAvailableClassPowers("bard", {
          classLevel: 2,
          trainedSkills: ["performance"],
          hasMusicalInstrument: true,
        }).map(({ id }) => id),
      ).toContain("music-fascinating-ballad");
    });

    test("Com poder já escolhido, repetível e não repetível", () => {
      const ids = (classId: string, powerId: string) =>
        getAvailableClassPowers(classId, {
          classLevel: 6,
          classPowerIds: [powerId],
        }).map(({ id }) => id);
      expect(ids("arcanist", "magical-knowledge")).toContain(
        "magical-knowledge",
      );
      expect(ids("bard", "star-power")).not.toContain("star-power");
    });
  });

  describe(".getClassPowerById()", () => {
    test("Com poder inexistente", () => {
      expect(() => getClassPowerById("bard", "nada")).toThrow(
        "Poder nada não encontrado para a classe bard.",
      );
    });
  });

  describe(".validateClassPowerSelection()", () => {
    test("Com nível insuficiente na classe do poder", () => {
      expect(
        validateClassPowerSelection({
          classId: "bard",
          powerIds: ["star-power"],
          character: {
            classLevels: { warrior: 8, bard: 5 },
            classLevel: 8,
          },
        }).valid,
      ).toBe(false);
    });

    test("Com pré-requisitos atendidos", () => {
      expect(
        validateClassPowerSelection({
          classId: "bard",
          powerIds: ["star-power"],
          character: { classLevel: 6 },
        }).valid,
      ).toBe(true);
    });

    test("Com nível de classe insuficiente", () => {
      expect(
        validateClassPowerSelection({
          classId: "bard",
          powerIds: ["star-power"],
          character: { classLevel: 5 },
        }),
      ).toEqual({
        valid: false,
        errors: [expect.stringContaining("não foram atendidos")],
        selected: [],
      });
    });

    test("Com poder repetível escolhido duas vezes", () => {
      expect(
        validateClassPowerSelection({
          classId: "arcanist",
          powerIds: ["magical-knowledge", "magical-knowledge"],
          character: { classLevel: 3 },
        }).valid,
      ).toBe(true);
    });

    test("Com poder não repetível escolhido duas vezes", () => {
      const { valid, errors } = validateClassPowerSelection({
        classId: "bard",
        powerIds: ["star-power", "star-power"],
        character: { classLevel: 6 },
      });
      expect(valid).toBe(false);
      expect(errors[0]).toContain("não pode ser escolhido mais de uma vez");
    });
  });

  describe(".getArcanistFamiliarOption()", () => {
    test("Com familiar inválido", () => {
      expect(getArcanistFamiliarOption("butterfly")).toBeDefined();
      expect(() => getArcanistFamiliarOption("nada")).toThrow(
        "Opção de familiar inválida: nada.",
      );
    });
  });

  describe(".getDruidWildShapeForm()", () => {
    test("Com forma veloz e deslocamento escolhido", () => {
      expect(
        getDruidWildShapeForm({
          formId: "swift",
          tier: "improved",
          classLevel: 6,
          movementType: "climb",
        }).rules.selectedMovement,
      ).toEqual({ type: "climb", value: 12 });
    });

    test("Com forma veloz sem deslocamento válido", () => {
      expect(() =>
        getDruidWildShapeForm({
          formId: "swift",
          tier: "improved",
          classLevel: 6,
        }),
      ).toThrow("Escolha uma opção de deslocamento válida para a forma veloz.");
    });

    test("Com nível insuficiente para o patamar", () => {
      const resolve = (tier: WildShapeTier, classLevel: number) => () =>
        getDruidWildShapeForm({ formId: "ferocious", tier, classLevel });
      expect(resolve("basic", 1)).toThrow(
        "A Forma Selvagem exige pelo menos 2 níveis de druida.",
      );
      expect(resolve("improved", 5)).toThrow(
        "A forma aprimorada exige pelo menos 6 níveis de druida.",
      );
      expect(resolve("superior", 11)).toThrow(
        "A forma superior exige pelo menos 12 níveis de druida.",
      );
    });
  });
});
