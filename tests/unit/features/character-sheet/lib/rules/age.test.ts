import {
  ageAllowsOrigin,
  applyAgeAttributeModifiers,
  getAgeEffects,
  getAgeExtraLevels,
  getAgeFeatureEntries,
  getAgeOriginBenefitCount,
  getAgeRanges,
  getBlockedAttributeIncreases,
  getRequiredAgeComplications,
  validateAge,
} from "@/features/character-sheet/lib/rules/age.ts";

const ZERO = {
  strength: 0,
  dexterity: 0,
  constitution: 0,
  intelligence: 0,
  wisdom: 0,
  charisma: 0,
};

describe("features/character-sheet/lib/rules/age.ts", () => {
  describe(".getAgeRanges()", () => {
    test("Com raça comum, longeva e de vida curta (p. 289)", () => {
      const labels = (raceId: string) =>
        Object.fromEntries(getAgeRanges(raceId).map((r) => [r.id, r.label]));

      expect(labels("human").adult).toBe("25 a 39 anos");
      // As longevas só multiplicam a partir de adulto.
      expect(labels("elf")).toMatchObject({
        child: "9 a 12 anos",
        young: "18 a 124 anos",
        adult: "125 a 199 anos",
      });
      // Goblins multiplicam todas as faixas por 0,7.
      expect(labels("goblin")).toMatchObject({
        child: "6 a 8 anos",
        young: "13 a 17 anos",
        ancient: "56+ anos",
      });
    });
  });

  describe(".getAgeExtraLevels()", () => {
    test("Com faixa padrão, mais velha e inexistente", () => {
      expect(getAgeExtraLevels(undefined)).toBe(0);
      expect(getAgeExtraLevels("ancient")).toBe(3);
      expect(getAgeExtraLevels("inexistente")).toBe(0);
    });
  });

  describe(".ageAllowsOrigin()", () => {
    test("Com criança e com as demais faixas", () => {
      expect(ageAllowsOrigin("child")).toBe(false);
      expect(ageAllowsOrigin("adolescent")).toBe(true);
      expect(ageAllowsOrigin(undefined)).toBe(true);
    });
  });

  describe(".getAgeOriginBenefitCount()", () => {
    test("Com adolescente e com a faixa padrão", () => {
      expect(getAgeOriginBenefitCount("adolescent")).toBe(1);
      expect(getAgeOriginBenefitCount(undefined)).toBe(2);
    });
  });

  describe(".getBlockedAttributeIncreases()", () => {
    test("Com velho e com maduro", () => {
      expect(getBlockedAttributeIncreases("old")).toEqual([
        "strength",
        "dexterity",
        "constitution",
      ]);
      expect(getBlockedAttributeIncreases("mature")).toEqual([]);
    });
  });

  describe(".applyAgeAttributeModifiers()", () => {
    test("Com faixa que altera atributos e com a faixa padrão", () => {
      const attributes = { ...ZERO, strength: 3 };

      expect(applyAgeAttributeModifiers(attributes, "child")).toEqual({
        ...ZERO,
        strength: 1,
        constitution: -1,
        wisdom: -1,
      });
      expect(applyAgeAttributeModifiers(attributes, "young")).toEqual(
        attributes,
      );
    });
  });

  describe(".getRequiredAgeComplications()", () => {
    test("Com adulto, só exige complicação se escolher o poder de Já Vi Coisas", () => {
      expect(getRequiredAgeComplications("adult")).toBe(0);
      expect(getRequiredAgeComplications("adult", "esquiva")).toBe(1);
      expect(getRequiredAgeComplications("mature")).toBe(2);
      expect(getRequiredAgeComplications("inexistente")).toBe(0);
    });
  });

  describe(".validateAge()", () => {
    test("Com faixa etária inexistente", () => {
      expect(validateAge({ ageBracket: "teen" })).toEqual([
        "Escolha uma faixa etária válida.",
      ]);
    });

    test("Com complicações na quantidade certa, a mais, a menos, repetidas ou inexistentes", () => {
      const validate = (ageBracket: string, ...ageComplications: string[]) =>
        validateAge({ ageBracket, ageComplications });

      expect(validate("mature", "worn-out", "gout")).toEqual([]);
      expect(validate("mature", "worn-out")).toEqual([
        "Escolha 2 complicação(ões) de idade para esta faixa etária.",
      ]);
      expect(validate("mature", "gout", "gout")).toEqual([
        "Não escolha a mesma complicação de idade mais de uma vez.",
      ]);
      expect(validate("mature", "gout", "inexistente")).toEqual([
        "Escolha complicações de idade válidas.",
      ]);
      expect(validate("young", "gout")).toEqual([
        "Esta faixa etária não recebe complicação de idade.",
      ]);
    });

    test("Com o poder de Já Vi Coisas", () => {
      const validate = (
        overrides: Parameters<typeof validateAge>[0],
        context?: Parameters<typeof validateAge>[1],
      ) =>
        validateAge(
          {
            ageBracket: "adult",
            agePower: "esquiva",
            ageComplications: ["gout"],
            ...overrides,
          },
          context,
        );

      expect(validate({})).toEqual([]);
      expect(validate({ ageComplications: [] })).toHaveLength(1);
      expect(validate({ agePower: "inexistente" })).toEqual([
        "Escolha um poder geral válido para Já Vi Coisas.",
      ]);
      expect(validate({}, { isPowerEligible: () => false })).toEqual([
        "Os pré-requisitos do poder geral de Já Vi Coisas não foram atendidos.",
      ]);
      expect(validate({ ageBracket: "young", ageComplications: [] })).toEqual([
        "Só o adulto recebe o poder geral de Já Vi Coisas.",
      ]);
    });
  });

  describe(".getAgeEffects()", () => {
    test("Com criança e com adolescente", () => {
      const child = getAgeEffects({ ageBracket: "child" });

      expect(child.defenseBonus).toBe(2);
      expect(child.skillBonuses).toEqual({
        fortitude: 5,
        reflexes: 5,
        will: 5,
      });
      expect(getAgeEffects({ ageBracket: "adolescent" }).additionalMana).toBe(
        3,
      );
    });

    test("Com complicações, soma por nível e penaliza as perícias do atributo", () => {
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
      // Rabugento não afeta Intimidação nem perícias de outros atributos.
      expect(old.skillBonuses.intimidation).toBeUndefined();
      expect(old.skillBonuses.athletics).toBeUndefined();
    });
  });

  describe(".getAgeFeatureEntries()", () => {
    test("Com a faixa padrão e com complicações de raça longeva", () => {
      expect(getAgeFeatureEntries({ ageBracket: "young" })).toEqual([]);

      const entries = getAgeFeatureEntries({
        ageBracket: "mature",
        ageComplications: ["gout", "inexistente", "cough"],
        raceId: "elf",
      });

      expect(entries.map(({ id }) => id)).toEqual([
        "age-mature",
        "age-complication-gout",
        "age-complication-cough",
      ]);
      expect(entries[0]!.description).toContain("200 a 299 anos");
    });
  });
});
