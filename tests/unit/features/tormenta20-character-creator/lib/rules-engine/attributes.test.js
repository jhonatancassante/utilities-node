import {
  applyRaceModifiers,
  convertRollToAttribute,
  validatePointBuy,
  validateRolledAttributes,
} from "@/features/tormenta20-character-creator/lib/rules-engine/attributes.js";

describe("motor de regras de Tormenta20 — atributos", () => {
  test("converte os resultados de rolagem conforme a tabela", () => {
    expect(convertRollToAttribute(7)).toBe(-2);
    expect(convertRollToAttribute(9)).toBe(-1);
    expect(convertRollToAttribute(11)).toBe(0);
    expect(convertRollToAttribute(13)).toBe(1);
    expect(convertRollToAttribute(15)).toBe(2);
    expect(convertRollToAttribute(17)).toBe(3);
    expect(convertRollToAttribute(18)).toBe(4);
  });

  test("rejeita resultados fora do intervalo de 3 a 18", () => {
    expect(() => convertRollToAttribute(2)).toThrow();
    expect(() => convertRollToAttribute(19)).toThrow();
  });

  test("valida uma distribuição por pontos dentro do limite de 10 pontos", () => {
    const result = validatePointBuy({
      strength: 2,
      dexterity: 2,
      constitution: 2,
      intelligence: 2,
      wisdom: 1,
      charisma: 1,
    });

    expect(result.valid).toBe(true);
    expect(result.pointsSpent).toBe(10);
    expect(result.availablePoints).toBe(10);
    expect(result.remainingPoints).toBe(0);
  });

  test("reduzir um atributo para –1 devolve um ponto ao orçamento", () => {
    const result = validatePointBuy({
      strength: 3,
      dexterity: 1,
      constitution: 1,
      intelligence: 1,
      wisdom: 0,
      charisma: -1,
    });

    expect(result.availablePoints).toBe(10);
    expect(result.pointsSpent).toBe(6);
    expect(result.remainingPoints).toBe(4);
    expect(result.valid).toBe(true);
  });

  test("não permite reduzir mais de um atributo para –1", () => {
    const result = validatePointBuy({
      strength: -1,
      dexterity: -1,
      constitution: 2,
      intelligence: 2,
      wisdom: 2,
      charisma: 2,
    });

    expect(result.valid).toBe(false);
  });

  test("não permite usar atributos que não existem na distribuição", () => {
    const result = validatePointBuy({
      strength: 2,
      dexterity: 2,
      constitution: 2,
      intelligence: 2,
      wisdom: 1,
      charisma: 1,
      luck: 0,
    });

    expect(result.valid).toBe(false);
  });

  test("aplica os modificadores fixos e flexíveis de raça", () => {
    expect(
      applyRaceModifiers(
        {
          strength: 0,
          dexterity: 0,
          constitution: 0,
          intelligence: 0,
          wisdom: 0,
          charisma: 0,
        },
        "human",
        { flexibleAttributes: ["strength", "dexterity", "wisdom"] },
      ),
    ).toEqual({
      strength: 1,
      dexterity: 1,
      constitution: 0,
      intelligence: 0,
      wisdom: 1,
      charisma: 0,
    });
  });

  test("impede bônus flexível em Carisma para lefou", () => {
    expect(() =>
      applyRaceModifiers({ charisma: 0 }, "lefou", {
        flexibleAttributes: ["strength", "dexterity", "charisma"],
      }),
    ).toThrow();
  });

  test("aplica a escolha entre aggelus e sulfure para suraggel", () => {
    expect(
      applyRaceModifiers({ wisdom: 0, charisma: 0 }, "suraggel", {
        lineage: "aggelus",
      }),
    ).toEqual({ wisdom: 2, charisma: 1 });
  });
  test("valida a soma mínima dos atributos obtidos por rolagem", () => {
    expect(
      validateRolledAttributes({
        strength: 1,
        dexterity: 1,
        constitution: 1,
        intelligence: 1,
        wisdom: 1,
        charisma: 1,
      }).valid,
    ).toBe(true);

    expect(
      validateRolledAttributes({
        strength: 0,
        dexterity: 0,
        constitution: 0,
        intelligence: 0,
        wisdom: 0,
        charisma: 0,
      }).valid,
    ).toBe(false);
  });

  test("rejeita valores que não podem ser obtidos na tabela de rolagem", () => {
    expect(
      validateRolledAttributes({
        strength: -3,
        dexterity: -1,
        constitution: 0,
        intelligence: 0,
        wisdom: 0,
        charisma: 0,
      }).valid,
    ).toBe(false);
  });
});
