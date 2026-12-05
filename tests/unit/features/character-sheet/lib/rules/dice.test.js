import {
  parseDiceNotation,
  rollDice,
  rollDie,
  rollNotation,
  sumDice,
} from "@/features/character-sheet/lib/rules/dice.js";

function sequence(...values) {
  let index = 0;

  return () => values[index++];
}

describe("features/character-sheet/lib/rules/dice.js", () => {
  describe(".rollDie()", () => {
    test("Converte o sorteio em resultado de 1 até o número de lados", () => {
      expect(rollDie(6, () => 0)).toBe(1);
      expect(rollDie(6, () => 0.999999)).toBe(6);
      expect(rollDie(20, () => 0.5)).toBe(11);
    });

    test("Rejeita dado com menos de 2 lados", () => {
      expect(() => rollDie(1)).toThrow("pelo menos 2 lados");
      expect(() => rollDie(2.5)).toThrow("pelo menos 2 lados");
    });

    test("Com o sorteio padrão, fica sempre dentro do intervalo", () => {
      for (let attempt = 0; attempt < 200; attempt += 1) {
        const result = rollDie(8);

        expect(result).toBeGreaterThanOrEqual(1);
        expect(result).toBeLessThanOrEqual(8);
      }
    });
  });

  describe(".rollDice()", () => {
    test("Rola a quantidade pedida usando o sorteio injetado", () => {
      expect(rollDice(3, 6, sequence(0, 0.5, 0.999))).toEqual([1, 4, 6]);
    });

    test("Rejeita quantidade inválida", () => {
      expect(() => rollDice(0, 6)).toThrow("quantidade de dados");
    });
  });

  describe(".sumDice()", () => {
    test("Soma os dados", () => {
      expect(sumDice([1, 4, 6])).toBe(11);
      expect(sumDice([])).toBe(0);
    });
  });

  describe(".parseDiceNotation()", () => {
    test("Lê notações como 2d6", () => {
      expect(parseDiceNotation("2d6")).toEqual({ count: 2, sides: 6 });
      expect(parseDiceNotation(" 10d10 ")).toEqual({ count: 10, sides: 10 });
    });

    test("Rejeita notações inválidas", () => {
      expect(() => parseDiceNotation("d6")).toThrow(
        "Notação de dados inválida",
      );
      expect(() => parseDiceNotation("2d6+1")).toThrow(
        "Notação de dados inválida",
      );
    });
  });

  describe(".rollNotation()", () => {
    test("Devolve os dados e o total", () => {
      expect(rollNotation("2d6", sequence(0, 0.999))).toEqual({
        dice: [1, 6],
        total: 7,
      });
    });
  });
});
