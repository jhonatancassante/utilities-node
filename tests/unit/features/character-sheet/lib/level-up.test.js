import {
  LEVEL_UP_STEPS,
  canAdvanceLevelUp,
  canLevelUp,
  describeClassGains,
  featuresGainedAt,
  levelsToReach,
  previousClassIds,
} from "@/features/character-sheet/lib/level-up.js";

describe("level-up", () => {
  test("tem as três etapas do modal", () => {
    expect(LEVEL_UP_STEPS.map(({ id }) => id)).toEqual([
      "class",
      "gains",
      "choices",
    ]);
  });

  test("só sobe de nível até o 20", () => {
    expect(canLevelUp(1)).toBe(true);
    expect(canLevelUp(19)).toBe(true);
    expect(canLevelUp(20)).toBe(false);
    expect(canLevelUp(undefined)).toBe(false);
  });

  test("calcula quantos níveis faltam para o nível inicial", () => {
    expect(levelsToReach(5, 1)).toBe(4);
    expect(levelsToReach(1, 1)).toBe(0);
    expect(levelsToReach(30, 1)).toBe(19);
    expect(levelsToReach("abc", 1)).toBe(0);
    expect(levelsToReach(3, 5)).toBe(0);
  });

  test("lista as classes anteriores sem repetir", () => {
    const levels = [
      { classId: "warrior" },
      { classId: "warrior" },
      { classId: "rogue" },
      { classId: "warrior" },
    ];

    expect(previousClassIds(levels, 3)).toEqual(["warrior", "rogue"]);
    expect(previousClassIds(levels, 1)).toEqual(["warrior"]);
  });

  test("ganhos por nível vêm do catálogo da classe", () => {
    expect(describeClassGains("arcanist")).toEqual({ hitPoints: 2, mana: 6 });
    expect(describeClassGains("nao-existe")).toBeNull();
  });

  test("habilidades do nível pedido", () => {
    const features = featuresGainedAt(
      [
        { characterLevel: 1, features: [] },
        { characterLevel: 2, features: ["inexistente-x"] },
      ],
      2,
    );

    expect(features).toHaveLength(1);
    expect(featuresGainedAt([], 3)).toEqual([]);
  });

  test("só avança sem pendências na progressão", () => {
    expect(canAdvanceLevelUp([])).toBe(true);
    expect(canAdvanceLevelUp(["Escolha um poder para o 2º nível."])).toBe(
      false,
    );
  });
});
