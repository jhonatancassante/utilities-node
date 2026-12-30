import { convertRollToAttribute } from "./attributes.ts";
import type { RolledAttribute } from "./creation-draft.ts";
import { rollDie as rollRandomDie } from "./dice.ts";

function rollD6() {
  return rollRandomDie(6);
}

export function rollFourD6DropLowest(rollDie = rollD6) {
  const dice = Array.from({ length: 4 }, () => rollDie());

  if (dice.some((die) => !Number.isInteger(die) || die < 1 || die > 6)) {
    throw new Error(
      "Cada dado deve apresentar um resultado inteiro entre 1 e 6.",
    );
  }

  const lowestIndex = dice.indexOf(Math.min(...dice));
  const total = dice.reduce(
    (sum, die, index) => sum + (index === lowestIndex ? 0 : die),
    0,
  );

  return { dice, total };
}

export function rollAttributeSet(rollDie = rollD6) {
  const results: RolledAttribute[] = Array.from({ length: 6 }, (_, index) => {
    const { dice, total } = rollFourD6DropLowest(rollDie);

    return {
      id: `rolled-attribute-${index + 1}`,
      dice,
      roll: total,
      modifier: convertRollToAttribute(total),
      rerolls: 0,
    };
  });

  let modifierTotal = results.reduce((sum, result) => sum + result.modifier, 0);
  let totalRerolls = 0;

  while (modifierTotal < 6) {
    const lowestIndex = results.reduce(
      (lowest, result, index, current) =>
        result.roll < current[lowest]!.roll ? index : lowest,
      0,
    );
    const { dice, total } = rollFourD6DropLowest(rollDie);

    results[lowestIndex] = {
      ...results[lowestIndex]!,
      dice,
      roll: total,
      modifier: convertRollToAttribute(total),
      rerolls: results[lowestIndex]!.rerolls + 1,
    };

    totalRerolls += 1;
    modifierTotal = results.reduce((sum, result) => sum + result.modifier, 0);
  }

  return { results, modifierTotal, totalRerolls };
}
