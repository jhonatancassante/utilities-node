import {
  partnersChangeAtLevel,
  canAdvanceLevelUp,
  canLevelUp,
  describeClassGains,
  featuresGainedAt,
  levelsToReach,
  previousClassIds,
} from "@/features/character-sheet/lib/level-up.js";

describe("features/character-sheet/lib/level-up.js", () => {
  describe(".canLevelUp()", () => {
    test("Antes do 20º nível, no 20º e sem nível", () => {
      expect(canLevelUp(1)).toBe(true);
      expect(canLevelUp(19)).toBe(true);
      expect(canLevelUp(20)).toBe(false);
      expect(canLevelUp(undefined)).toBe(false);
    });
  });

  describe(".levelsToReach()", () => {
    test("Com nível acima, igual, abaixo, inválido e além do 20º", () => {
      expect(levelsToReach(5, 1)).toBe(4);
      expect(levelsToReach(1, 1)).toBe(0);
      expect(levelsToReach(30, 1)).toBe(19);
      expect(levelsToReach("abc", 1)).toBe(0);
      expect(levelsToReach(3, 5)).toBe(0);
    });
  });

  describe(".previousClassIds()", () => {
    test("Com classes repetidas antes do nível", () => {
      const levels = [
        { classId: "warrior" },
        { classId: "warrior" },
        { classId: "rogue" },
        { classId: "warrior" },
      ];

      expect(previousClassIds(levels, 3)).toEqual(["warrior", "rogue"]);
      expect(previousClassIds(levels, 1)).toEqual(["warrior"]);
    });
  });

  describe(".describeClassGains()", () => {
    test("Com classe existente e inexistente", () => {
      expect(describeClassGains("arcanist")).toEqual({ hitPoints: 2, mana: 6 });
      expect(describeClassGains("nao-existe")).toBeNull();
    });
  });

  describe(".featuresGainedAt()", () => {
    test("Com habilidades no nível pedido e sem o nível", () => {
      const features = featuresGainedAt(
        [
          { characterLevel: 1, features: [] },
          { characterLevel: 2, features: ["inexistente-x"] },
        ],
        2,
      );

      expect(features).toEqual(["inexistente-x"]);
      expect(featuresGainedAt([], 3)).toEqual([]);
    });
  });

  describe(".canAdvanceLevelUp()", () => {
    test("Com e sem pendências na progressão", () => {
      expect(canAdvanceLevelUp([])).toBe(true);
      expect(canAdvanceLevelUp(["Escolha um poder para o 2º nível."])).toBe(
        false,
      );
    });
  });

  describe(".partnersChangeAtLevel()", () => {
    const at = (characterLevel, extra = {}) =>
      partnersChangeAtLevel({
        characterLevel,
        classId: "warrior",
        classLevel: characterLevel,
        ...extra,
      });

    test("Só nos níveis em que o limite ou o parceiro mudam", () => {
      const levels = Array.from({ length: 20 }, (_, index) => index + 1);

      expect(levels.filter((level) => at(level))).toEqual([5, 7, 15, 17]);
    });

    test("Com montaria sagrada, no 5º e no 11º nível de paladino", () => {
      expect(at(9, { classId: "paladin", classLevel: 5 })).toBe(true);
      expect(at(12, { classId: "paladin", classLevel: 11 })).toBe(true);
      expect(at(12, { classId: "paladin", classLevel: 10 })).toBe(false);
    });

    test("Com pendência de parceiro, em qualquer nível", () => {
      expect(
        at(9, { errors: ["Escolha 2 perícia(s) para o parceiro Ajudante."] }),
      ).toBe(true);
      expect(at(9, { errors: ["Escolha um poder para o 9º nível."] })).toBe(
        false,
      );
    });
  });
});
