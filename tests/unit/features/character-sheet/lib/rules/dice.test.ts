import { originStartingEquipment } from "@/features/character-sheet/lib/rules/data/origin-equipment.ts";
import {
  parseDiceFormula,
  parseDiceNotation,
  rollFormula,
  rollMoney,
  rollDice,
  rollDie,
  rollNotation,
  sumDice,
} from "@/features/character-sheet/lib/rules/dice.ts";

function sequence(...values: number[]) {
  let index = 0;

  return () => values[index++]!;
}

describe("features/character-sheet/lib/rules/dice.ts", () => {
  describe(".rollDie()", () => {
    test("Com o menor, o maior e um sorteio intermediário", () => {
      expect(rollDie(6, () => 0)).toBe(1);
      expect(rollDie(6, () => 0.999999)).toBe(6);
      expect(rollDie(20, () => 0.5)).toBe(11);
    });

    test("Com menos de 2 lados ou lados fracionados", () => {
      expect(() => rollDie(1)).toThrow("pelo menos 2 lados");
      expect(() => rollDie(2.5)).toThrow("pelo menos 2 lados");
    });

    test("Com o sorteio padrão, sempre dentro do intervalo", () => {
      for (let attempt = 0; attempt < 200; attempt += 1) {
        const result = rollDie(8);

        expect(result).toBeGreaterThanOrEqual(1);
        expect(result).toBeLessThanOrEqual(8);
      }
    });
  });

  describe(".rollDice()", () => {
    test("Com a quantidade pedida e o sorteio injetado", () => {
      expect(rollDice(3, 6, sequence(0, 0.5, 0.999))).toEqual([1, 4, 6]);
    });

    test("Com quantidade inválida", () => {
      expect(() => rollDice(0, 6)).toThrow("quantidade de dados");
    });
  });

  describe(".sumDice()", () => {
    test("Com dados e com lista vazia", () => {
      expect(sumDice([1, 4, 6])).toBe(11);
      expect(sumDice([])).toBe(0);
    });
  });

  describe(".parseDiceNotation()", () => {
    test("Com notação válida", () => {
      expect(parseDiceNotation("2d6")).toEqual({ count: 2, sides: 6 });
      expect(parseDiceNotation(" 10d10 ")).toEqual({ count: 10, sides: 10 });
    });

    test("Com notação inválida", () => {
      expect(() => parseDiceNotation("d6")).toThrow(
        "Notação de dados inválida",
      );
      expect(() => parseDiceNotation("2d6+1")).toThrow(
        "Notação de dados inválida",
      );
    });
  });

  describe(".rollNotation()", () => {
    test("Com os dados e o total", () => {
      expect(rollNotation("2d6", sequence(0, 0.999))).toEqual({
        dice: [1, 6],
        total: 7,
      });
    });
  });

  describe(".rollMoney()", () => {
    test.each([
      ["2d6 T$", 2],
      ["T$ 6d12", 6],
      ["T$ 100", 100],
    ])("Com %s, no menor resultado", (amount, total) => {
      expect(rollMoney(amount, () => 0)).toBe(total);
    });

    test("Rola o dinheiro de todas as origens", () => {
      const amounts = Object.values(originStartingEquipment)
        .flat()
        .flatMap(({ dice }) => dice ?? []);

      expect(amounts).not.toEqual([]);
      for (const amount of amounts) {
        expect(rollMoney(amount)).toBeGreaterThan(0);
      }
    });
  });

  describe(".rollFormula()", () => {
    test("Com vários dados e um número fixo", () => {
      expect(rollFormula("2d6 + 1d8 - 1", sequence(0, 0.999, 0.5))).toEqual({
        dice: [1, 6, 5],
        bonus: -1,
        total: 11,
      });
    });

    test("Recusa o que não é fórmula e números enormes", () => {
      for (const formula of ["", "d6", "2d6+", "1d1", "999d6", "1d6x2"]) {
        expect(parseDiceFormula(formula)).toBeNull();
      }
      expect(() => rollFormula("dano")).toThrow("Fórmula de dados inválida");
    });
  });
});
