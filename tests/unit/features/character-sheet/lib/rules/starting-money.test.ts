import {
  resolveMoneyForLevel,
  rollInitialMoney,
  rollInitialMoneyDetailed,
} from "@/features/character-sheet/lib/rules/starting-money.ts";

describe("features/character-sheet/lib/rules/starting-money.ts", () => {
  describe(".rollInitialMoney()", () => {
    test("Com 4d6 no 1º nível", () => {
      const rolls = [0, 0.2, 0.6, 0.999];
      let index = 0;

      expect(rollInitialMoney(() => rolls[index++]!)).toBe(13);
      expect(index).toBe(4);
    });
  });

  describe(".rollInitialMoneyDetailed()", () => {
    test("Com os dados rolados e o total", () => {
      const rolls = [0.999, 0.6, 0.6, 0];
      let index = 0;

      expect(rollInitialMoneyDetailed(() => rolls[index++]!)).toEqual({
        dice: [6, 4, 4, 1],
        total: 15,
      });
    });
  });

  describe(".resolveMoneyForLevel()", () => {
    test("Sem rolagem no 1º nível", () => {
      expect(resolveMoneyForLevel({}, 1)).toBe(null);
    });

    test("Sem registro num nível acima do 1º", () => {
      expect(resolveMoneyForLevel({}, 5)).toEqual({ level: 5, value: 2000 });
    });

    test("Com saldo já registrado no nível", () => {
      const rolled = { level: 1, value: 14, dice: [3, 4, 3, 4] };

      expect(resolveMoneyForLevel({ 1: rolled }, 1)).toBe(rolled);
    });

    test("Mudado à mão, acompanha o personagem de um nível a outro", () => {
      const money = { level: 1, value: 37, adjusted: true };

      expect(resolveMoneyForLevel({}, 2, money)).toEqual({
        ...money,
        level: 2,
      });
      expect(resolveMoneyForLevel({}, 2, { level: 1, value: 14 })).toEqual({
        level: 2,
        value: 300,
      });
    });
  });
});
