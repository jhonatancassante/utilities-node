import {
  rollAttributeSet,
  rollFourD6DropLowest,
} from "@/features/tormenta20-character-creator/lib/attribute-rolling.js";

describe("rolagem de atributos", () => {
  test("rola 4d6, descarta o menor dado e soma os outros três", () => {
    const dice = [6, 5, 4, 1];
    const result = rollFourD6DropLowest(() => dice.shift());

    expect(result).toEqual({
      dice: [6, 5, 4, 1],
      total: 15,
    });
  });

  test("repete a menor rolagem até a soma dos modificadores chegar a 6", () => {
    const dice = [...Array(24).fill(1), ...Array(12).fill(6)];
    const { results, modifierTotal, totalRerolls } = rollAttributeSet(() =>
      dice.shift(),
    );

    expect(totalRerolls).toBe(3);
    expect(modifierTotal).toBe(6);
    expect(results).toHaveLength(6);
    expect(results.map(({ modifier }) => modifier)).toEqual([
      4, 4, 4, -2, -2, -2,
    ]);
    expect(results.filter(({ rerolls }) => rerolls > 0)).toHaveLength(3);
  });

  test("rejeita resultados de dado fora do intervalo de 1 a 6", () => {
    expect(() => rollFourD6DropLowest(() => 7)).toThrow(
      "Cada dado deve apresentar um resultado inteiro entre 1 e 6.",
    );
  });
});
