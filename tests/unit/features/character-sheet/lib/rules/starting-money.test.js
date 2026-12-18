import {
  initialMoneyByLevel,
  resolveMoneyForLevel,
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

  describe(".resolveMoneyForLevel()", () => {
    test("No 1º nível sem rolagem devolve null", () => {
      expect(resolveMoneyForLevel({}, 1)).toBe(null);
    });

    test("Sem registro, usa o valor da Tabela 3-1 do nível", () => {
      expect(resolveMoneyForLevel({}, 5)).toEqual({ level: 5, value: 2000 });
    });

    test("Volta ao saldo rolado no 1º nível depois de passar por outros níveis", () => {
      const rolled = { level: 1, value: 14, dice: [3, 4, 3, 4] };

      expect(resolveMoneyForLevel({ 1: rolled }, 1)).toBe(rolled);
    });

    test("Volta ao saldo ajustado de um nível intermediário", () => {
      const adjusted = { level: 3, value: 777 };

      expect(resolveMoneyForLevel({ 3: adjusted }, 3)).toBe(adjusted);
    });
  });
});
