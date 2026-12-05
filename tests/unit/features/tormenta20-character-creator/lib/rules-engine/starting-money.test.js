import {
  initialMoneyByLevel,
  rollInitialMoney,
} from "@/features/tormenta20-character-creator/lib/rules-engine/starting-money.js";

describe("dinheiro inicial de Tormenta20 v1.3", () => {
  test("mantém os valores fixos dos níveis 2 a 20", () => {
    expect(Object.values(initialMoneyByLevel).slice(1)).toEqual([
      300, 600, 1000, 2000, 3000, 5000, 7000, 10000, 13000, 19000, 27000, 36000,
      49000, 66000, 88000, 110000, 150000, 200000, 260000,
    ]);
  });

  test("rola exatamente 4d6 no primeiro nível", () => {
    const rolls = [0, 0.2, 0.6, 0.999];
    let index = 0;
    expect(rollInitialMoney(() => rolls[index++])).toBe(13);
    expect(index).toBe(4);
  });
});
