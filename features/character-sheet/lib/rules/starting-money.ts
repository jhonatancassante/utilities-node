import type { InitialMoneyState } from "@/features/character-sheet/lib/character-file.ts";
import { rollDice, sumDice } from "./dice.ts";

export const initialMoneyByLevel: Readonly<Record<number, number | null>> =
  Object.freeze({
    1: null,
    2: 300,
    3: 600,
    4: 1000,
    5: 2000,
    6: 3000,
    7: 5000,
    8: 7000,
    9: 10000,
    10: 13000,
    11: 19000,
    12: 27000,
    13: 36000,
    14: 49000,
    15: 66000,
    16: 88000,
    17: 110000,
    18: 150000,
    19: 200000,
    20: 260000,
  });

export function rollInitialMoney(random = Math.random) {
  return rollInitialMoneyDetailed(random).total;
}

// Igual a `rollInitialMoney`, mas devolve também os dados rolados.
export function rollInitialMoneyDetailed(random = Math.random) {
  const dice = rollDice(4, 6, random);
  return { dice, total: sumDice(dice) };
}

// Saldo de um nível: o atual, se foi mudado à mão; o que foi rolado ou ajustado naquele nível
// (`moneyByLevel`) ou, sem registro, o valor da Tabela 3-1. No 1º nível, sem
// rolagem, devolve `null` (a rolagem de 4d6 é obrigatória).
export function resolveMoneyForLevel(
  moneyByLevel: Record<number, InitialMoneyState | undefined> | undefined,
  level: number,
  current?: InitialMoneyState | null,
): InitialMoneyState | null {
  if (current?.adjusted) {
    return { ...current, level };
  }

  return (
    moneyByLevel?.[level] ??
    (level === 1 ? null : { level, value: initialMoneyByLevel[level]! })
  );
}
