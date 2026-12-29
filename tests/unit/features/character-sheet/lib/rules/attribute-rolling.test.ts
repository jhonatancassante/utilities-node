import {
  rollAttributeSet,
  rollFourD6DropLowest,
} from "@/features/character-sheet/lib/rules/attribute-rolling.ts";

describe("features/character-sheet/lib/rules/attribute-rolling.ts", () => {
  describe(".rollFourD6DropLowest()", () => {
    test("Com 4d6, descarta só o menor dado e soma os outros três", () => {
      const roll = (...dice: number[]) =>
        rollFourD6DropLowest(() => dice.shift()!);

      expect(roll(6, 5, 4, 1)).toEqual({ dice: [6, 5, 4, 1], total: 15 });
      expect(roll(2, 5, 2, 3)).toEqual({ dice: [2, 5, 2, 3], total: 10 });
    });

    test("Com resultado de dado fora do intervalo de 1 a 6", () => {
      expect(() => rollFourD6DropLowest(() => 7)).toThrow(
        "Cada dado deve apresentar um resultado inteiro entre 1 e 6.",
      );
    });
  });

  describe(".rollAttributeSet()", () => {
    test("Com soma baixa, repete a menor rolagem até os modificadores somarem 6", () => {
      const dice = [...Array(24).fill(1), ...Array(12).fill(6)];
      const { results, modifierTotal, totalRerolls } = rollAttributeSet(() =>
        dice.shift(),
      );

      expect(totalRerolls).toBe(3);
      expect(modifierTotal).toBe(6);
      expect(results.map(({ modifier }) => modifier)).toEqual([
        4, 4, 4, -2, -2, -2,
      ]);
      expect(results.map(({ rerolls }) => rerolls)).toEqual([1, 1, 1, 0, 0, 0]);
    });

    test("Com soma 5, um ponto abaixo do mínimo, repete uma rolagem", () => {
      const dice = [
        ...Array(5).fill([4, 4, 4, 1]).flat(),
        ...[4, 3, 3, 1],
        ...Array(4).fill(6),
      ];
      const { modifierTotal, totalRerolls } = rollAttributeSet(() =>
        dice.shift(),
      );

      expect(totalRerolls).toBe(1);
      expect(modifierTotal).toBe(9);
    });

    test("Com soma suficiente, não repete nenhuma rolagem", () => {
      const { modifierTotal, totalRerolls } = rollAttributeSet(() => 4);

      expect(modifierTotal).toBe(6);
      expect(totalRerolls).toBe(0);
    });
  });
});
