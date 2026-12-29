import {
  KHALMYR_DEFAULT_ASSIGNMENT,
  KHALMYR_EXAMPLE_ASSIGNMENT,
  applyRaceModifiers,
  assignKhalmyrValue,
  convertRollToAttribute,
  getKhalmyrAvailableValues,
  getKhalmyrRemainingValues,
  getRaceModifierSlots,
  validateKhalmyrAttributes,
  validatePointBuy,
  validateRolledAttributes,
} from "@/features/character-sheet/lib/rules/attributes.ts";

const ZERO = {
  strength: 0,
  dexterity: 0,
  constitution: 0,
  intelligence: 0,
  wisdom: 0,
  charisma: 0,
};

describe("features/character-sheet/lib/rules/attributes.ts", () => {
  describe(".convertRollToAttribute()", () => {
    test("Com rolagens de cada faixa da tabela", () => {
      expect([3, 7, 9, 11, 13, 15, 17, 18].map(convertRollToAttribute)).toEqual(
        [-2, -2, -1, 0, 1, 2, 3, 4],
      );
    });

    test("Com resultado fora do intervalo de 3 a 18", () => {
      const message = "A rolagem deve ser um número inteiro entre 3 e 18.";

      for (const roll of [2, 19, 10.5]) {
        expect(() => convertRollToAttribute(roll)).toThrow(message);
      }
    });
  });

  describe(".validatePointBuy()", () => {
    test("Com distribuição no limite dos pontos", () => {
      expect(
        validatePointBuy({
          strength: 2,
          dexterity: 2,
          constitution: 2,
          intelligence: 2,
          wisdom: 1,
          charisma: 1,
        }),
      ).toEqual({
        valid: true,
        errors: [],
        pointsSpent: 10,
        availablePoints: 10,
        remainingPoints: 0,
      });
    });

    test("Com distribuição acima dos pontos disponíveis", () => {
      const result = validatePointBuy({ ...ZERO, strength: 4, dexterity: 3 });

      expect(result.pointsSpent).toBe(11);
      expect(result.errors).toEqual([
        "A distribuição ultrapassa os pontos disponíveis.",
      ]);
      expect(result.valid).toBe(false);
    });

    test("Com um atributo em –1, devolve um ponto ao orçamento", () => {
      expect(
        validatePointBuy({
          strength: 3,
          dexterity: 1,
          constitution: 1,
          intelligence: 1,
          wisdom: 0,
          charisma: -1,
        }),
      ).toMatchObject({ valid: true, pointsSpent: 6, remainingPoints: 4 });
    });

    test("Com mais de um atributo em –1", () => {
      expect(
        validatePointBuy({ ...ZERO, strength: -1, dexterity: -1 }).errors,
      ).toEqual(["Apenas um atributo pode ser reduzido para –1."]);
    });

    test("Com atributo que não existe ou valor fora da tabela de custos", () => {
      // @ts-expect-error atributo que não existe
      expect(validatePointBuy({ ...ZERO, luck: 0 }).errors).toEqual([
        "Informe somente os seis atributos.",
      ]);
      expect(validatePointBuy({ ...ZERO, strength: 5 }).errors).toEqual([
        "strength: valor inválido para compra por pontos.",
      ]);
    });
  });

  describe(".getRaceModifierSlots()", () => {
    test("Com modificadores fixos, com linhagem e com raça inexistente", () => {
      expect(getRaceModifierSlots("dwarf")).toEqual([2, 1, -1]);
      expect(getRaceModifierSlots("suraggel", { lineage: "aggelus" })).toEqual([
        2, 1,
      ]);
      expect(getRaceModifierSlots("inexistente")).toEqual([]);
    });
  });

  describe(".applyRaceModifiers()", () => {
    test("Com raça inexistente", () => {
      expect(() => applyRaceModifiers(ZERO, "inexistente")).toThrow(
        "Raça não encontrada: inexistente.",
      );
    });

    test("Com modificadores fixos, soma bônus e penalidades (sílfide)", () => {
      expect(applyRaceModifiers({ ...ZERO, charisma: 1 }, "sylph")).toEqual({
        ...ZERO,
        charisma: 3,
        dexterity: 1,
        strength: -2,
      });
    });

    test("Com modificador fixo e bônus flexíveis na mesma raça (osteon)", () => {
      expect(
        applyRaceModifiers(ZERO, "osteon", {
          flexibleAttributes: ["strength", "dexterity", "wisdom"],
        }),
      ).toEqual({
        ...ZERO,
        constitution: -1,
        strength: 1,
        dexterity: 1,
        wisdom: 1,
      });
    });

    test("Com quantidade, repetição ou atributo inválido no bônus flexível", () => {
      const apply = (raceId: string, flexibleAttributes: string[]) => () =>
        applyRaceModifiers(ZERO, raceId, { flexibleAttributes });

      expect(apply("human", ["strength", "wisdom"])).toThrow(
        "Escolha 3 atributos para o bônus racial.",
      );
      expect(apply("human", ["strength", "strength", "wisdom"])).toThrow(
        "Os atributos escolhidos devem ser diferentes.",
      );
      expect(apply("lefou", ["strength", "dexterity", "charisma"])).toThrow(
        "A raça não permite um dos atributos escolhidos.",
      );
    });

    test("Com +2 em um atributo ou +1 em dois (kallyanach)", () => {
      const apply = (...flexibleAttributes: string[]) =>
        applyRaceModifiers(ZERO, "kallyanach", { flexibleAttributes });

      expect(apply("wisdom")).toEqual({ ...ZERO, wisdom: 2 });
      expect(apply("wisdom", "charisma")).toEqual({
        ...ZERO,
        wisdom: 1,
        charisma: 1,
      });
      expect(() => apply("wisdom", "charisma", "strength")).toThrow(
        /ou 1 atributo \(\+2\)/,
      );
    });

    test("Com conjunto de atributos escolhido por linhagem ou gênero", () => {
      expect(
        applyRaceModifiers(ZERO, "suraggel", { lineage: "aggelus" }),
      ).toEqual({ ...ZERO, wisdom: 2, charisma: 1 });
      expect(
        applyRaceModifiers(ZERO, "nagah", { attributeSet: "female" }),
      ).toEqual({ ...ZERO, intelligence: 1, wisdom: 1, charisma: 1 });
      expect(() => applyRaceModifiers(ZERO, "nagah", {})).toThrow(
        "Escolha uma opção válida de modificadores raciais.",
      );
    });

    test("Com herança e bônus flexíveis somados (moreau)", () => {
      expect(
        applyRaceModifiers(ZERO, "moreau", {
          lineage: "lion",
          flexibleAttributes: ["strength", "charisma"],
        }),
      ).toEqual({ ...ZERO, strength: 2, charisma: 1 });
    });

    test("Com natureza animal, o duende soma +1 no atributo escolhido", () => {
      const apply = (duendeNature: string) =>
        applyRaceModifiers(ZERO, "duende", {
          duendeNature,
          duendeSize: "tiny",
          animalAttribute: "wisdom",
          flexibleAttributes: ["wisdom", "dexterity"],
        });

      expect(apply("animal")).toEqual({
        ...ZERO,
        strength: -1,
        dexterity: 1,
        wisdom: 2,
      });
      expect(apply("mineral").wisdom).toBe(1);
    });

    test("Com a Herança de Al-Gazara, soma +1 no atributo sorteado", () => {
      expect(
        applyRaceModifiers(ZERO, "suraggel", {
          lineage: "aggelus",
          heritage: "al-gazara",
          heritageOptions: { attribute: "strength" },
        }),
      ).toEqual({ ...ZERO, strength: 1, wisdom: 2, charisma: 1 });
    });

    test("Com raças abertas, aplica cada modificador no atributo escolhido", () => {
      const openAttributes = ["strength", "charisma", "dexterity"];

      expect(
        applyRaceModifiers(ZERO, "dwarf", { openRaces: true, openAttributes }),
      ).toEqual({ ...ZERO, strength: 2, charisma: 1, dexterity: -1 });
      // Sem a regra, os modificadores continuam fixos.
      expect(applyRaceModifiers(ZERO, "dwarf", { openAttributes })).toEqual({
        ...ZERO,
        constitution: 2,
        wisdom: 1,
        dexterity: -1,
      });
    });

    test("Com raças abertas e distribuição incompleta, repetida ou inválida", () => {
      const apply = (openAttributes: string[]) => () =>
        applyRaceModifiers(ZERO, "dwarf", { openRaces: true, openAttributes });

      expect(apply([])).toThrow(/um atributo para cada modificador/);
      expect(apply(["strength", "strength", "wisdom"])).toThrow(
        /mesmo atributo/,
      );
      expect(apply(["strength", "wisdom", "nada"])).toThrow(
        /escolha um atributo/,
      );
    });

    test("Com raças abertas em raça com linhagem", () => {
      const apply = (lineage: string | undefined) =>
        applyRaceModifiers(ZERO, "suraggel", {
          openRaces: true,
          lineage,
          openAttributes: ["strength", "intelligence"],
        });

      expect(apply("aggelus")).toEqual({
        ...ZERO,
        strength: 2,
        intelligence: 1,
      });
      expect(() => apply(undefined)).toThrow(
        "Escolha uma opção válida de modificadores raciais.",
      );
    });
  });

  describe(".validateRolledAttributes()", () => {
    test("Com a soma mínima e um ponto abaixo dela", () => {
      const ones = {
        strength: 1,
        dexterity: 1,
        constitution: 1,
        intelligence: 1,
        wisdom: 1,
        charisma: 1,
      };

      expect(validateRolledAttributes(ones)).toEqual({
        valid: true,
        errors: [],
        total: 6,
      });
      expect(validateRolledAttributes({ ...ones, charisma: 0 }).errors).toEqual(
        [
          "A soma dos atributos deve ser pelo menos 6. Role novamente o menor resultado.",
        ],
      );
    });

    test("Com valor que não sai na tabela de rolagem", () => {
      expect(
        validateRolledAttributes({
          strength: 5,
          dexterity: 1,
          constitution: 1,
          intelligence: 1,
          wisdom: 1,
          charisma: 1,
        }).errors,
      ).toEqual([
        "Os atributos devem corresponder aos resultados da tabela de rolagem.",
      ]);
    });
  });

  describe(".validateKhalmyrAttributes()", () => {
    test("Com a distribuição do método, com valor repetido e incompleta", () => {
      const invalidDistribution = [
        "Distribuição Khalmyr: use exatamente os valores 3, 3, 2, 1, 0 e –1, cada um em um atributo.",
      ];

      expect(validateKhalmyrAttributes(KHALMYR_EXAMPLE_ASSIGNMENT)).toEqual({
        valid: true,
        errors: [],
      });
      expect(
        validateKhalmyrAttributes({
          strength: -1,
          dexterity: 0,
          constitution: 1,
          intelligence: 2,
          wisdom: 3,
          charisma: 3,
        }).valid,
      ).toBe(true);
      expect(
        validateKhalmyrAttributes({
          ...KHALMYR_EXAMPLE_ASSIGNMENT,
          charisma: 3,
        }).errors,
      ).toEqual(invalidDistribution);
      expect(
        validateKhalmyrAttributes(KHALMYR_DEFAULT_ASSIGNMENT).errors,
      ).toEqual(invalidDistribution);
      expect(validateKhalmyrAttributes({ strength: 3 }).errors).toEqual([
        "Informe os seis atributos.",
      ]);
    });
  });

  describe(".getKhalmyrAvailableValues()", () => {
    test("Com valores já usados e depois liberados", () => {
      const current = { ...ZERO, strength: 2, wisdom: -1 };

      expect(getKhalmyrAvailableValues(current, "charisma")).toEqual([3, 1, 0]);
      // O atributo editado mantém o valor que já tem.
      expect(getKhalmyrAvailableValues(current, "strength")).toEqual([
        3, 2, 1, 0,
      ]);
      expect(
        getKhalmyrAvailableValues({ ...current, strength: 0 }, "charisma"),
      ).toEqual([3, 2, 1, 0]);
    });
  });

  describe(".getKhalmyrRemainingValues()", () => {
    test("Com distribuição parcial e completa", () => {
      expect(
        getKhalmyrRemainingValues({ ...ZERO, strength: 3, wisdom: -1 }),
      ).toEqual([3, 2, 1]);
      expect(getKhalmyrRemainingValues(KHALMYR_EXAMPLE_ASSIGNMENT)).toEqual([]);
    });
  });

  describe(".assignKhalmyrValue()", () => {
    test("Com valor disponível, esgotado e fora do método", () => {
      const current = assignKhalmyrValue(
        assignKhalmyrValue(KHALMYR_DEFAULT_ASSIGNMENT, "strength", 3),
        "dexterity",
        3,
      );

      expect(current).toEqual({ ...ZERO, strength: 3, dexterity: 3 });
      // Só existem dois +3: o terceiro pedido é ignorado.
      expect(assignKhalmyrValue(current, "charisma", 3)).toBe(current);
      expect(assignKhalmyrValue(current, "charisma", 4)).toBe(current);
      expect(assignKhalmyrValue(current, "strength", 0)).toEqual({
        ...ZERO,
        dexterity: 3,
      });
    });
  });
});
