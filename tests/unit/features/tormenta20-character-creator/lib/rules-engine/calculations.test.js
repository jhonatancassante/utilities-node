import {
  calculateDerivedStats,
  calculateSkillBonus,
} from "@/features/tormenta20-character-creator/lib/rules-engine/calculations.js";

describe("motor de regras de Tormenta20 — cálculos", () => {
  test("calcula PV, PM e Defesa de um arcanista de 1º nível", () => {
    expect(
      calculateDerivedStats({
        attributes: { constitution: 2, dexterity: 3 },
        classId: "arcanist",
      }),
    ).toEqual({
      level: 1,
      maximumHitPoints: 10,
      maximumMana: 6,
      defense: 13,
      skillTrainingBonus: 2,
      halfLevel: 0,
    });
  });

  test("calcula PV por nível respeitando o mínimo de 1 PV por nível ganho", () => {
    const result = calculateDerivedStats({
      attributes: { constitution: -5, dexterity: 0 },
      classId: "arcanist",
      level: 3,
    });

    expect(result.maximumHitPoints).toBe(-2);
  });

  test("calcula bônus de perícia com metade do nível e treinamento", () => {
    expect(
      calculateSkillBonus({
        skillId: "stealth",
        attributes: { dexterity: 3 },
        level: 8,
        trained: true,
      }),
    ).toBe(11);
  });

  test("altera o bônus de treinamento nos níveis 7 e 15", () => {
    const common = {
      skillId: "fight",
      attributes: { strength: 2 },
      trained: true,
    };

    expect(calculateSkillBonus({ ...common, level: 6 })).toBe(7);
    expect(calculateSkillBonus({ ...common, level: 7 })).toBe(9);
    expect(calculateSkillBonus({ ...common, level: 15 })).toBe(15);
  });

  test("rejeita nível fora da faixa de personagem", () => {
    expect(() =>
      calculateDerivedStats({
        attributes: {},
        classId: "arcanist",
        level: 21,
      }),
    ).toThrow();
  });
});
