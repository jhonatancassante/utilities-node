import {
  initialMoneyByLevel,
  rollInitialMoney,
  rollInitialMoneyDetailed,
} from "@/features/character-sheet/lib/rules/starting-money.js";

describe("features/character-sheet/lib/rules/starting-money.js", () => {
  describe("initialMoneyByLevel", () => {
    test("Cresce a cada nível e mantém os extremos do livro", () => {
      const values = Object.values(initialMoneyByLevel).slice(1);

      expect(values[0]).toBe(300);
      expect(values.at(-1)).toBe(260000);
      values.slice(1).forEach((value, index) => {
        expect(value).toBeGreaterThan(values[index]);
      });
    });
  });

  describe(".rollInitialMoney()", () => {
    test("Rola exatamente 4d6 no primeiro nível", () => {
      const rolls = [0, 0.2, 0.6, 0.999];
      let index = 0;

      expect(rollInitialMoney(() => rolls[index++])).toBe(13);
      expect(index).toBe(4);
    });
  });

  describe(".rollInitialMoneyDetailed()", () => {
    test("Devolve os dados rolados junto com o total", () => {
      const rolls = [0.999, 0.6, 0.6, 0];
      let index = 0;

      expect(rollInitialMoneyDetailed(() => rolls[index++])).toEqual({
        dice: [6, 4, 4, 1],
        total: 15,
      });
    });
  });
});
