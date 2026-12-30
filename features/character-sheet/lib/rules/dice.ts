// Rolagem de dados. `random` é injetável (padrão: Math.random) para que os
// testes sejam determinísticos. Nenhum outro arquivo da ficha deve chamar
// Math.random diretamente.

export function rollDie(sides: number, random = Math.random) {
  if (!Number.isInteger(sides) || sides < 2) {
    throw new Error("O dado deve ter pelo menos 2 lados.");
  }

  return Math.floor(random() * sides) + 1;
}

export function rollDice(count: number, sides: number, random = Math.random) {
  if (!Number.isInteger(count) || count < 1) {
    throw new Error("A quantidade de dados deve ser um inteiro positivo.");
  }

  return Array.from({ length: count }, () => rollDie(sides, random));
}

export function sumDice(dice: readonly number[]) {
  return dice.reduce((total, die) => total + die, 0);
}

export function parseDiceNotation(notation: string) {
  const match = /^(\d+)d(\d+)$/.exec(String(notation).trim());

  if (!match) {
    throw new Error(`Notação de dados inválida: ${notation}.`);
  }

  return { count: Number(match[1]), sides: Number(match[2]) };
}

// Rola uma notação como "2d6" e devolve os dados e o total.
export function rollNotation(notation: string, random = Math.random) {
  const { count, sides } = parseDiceNotation(notation);
  const dice = rollDice(count, sides, random);

  return { dice, total: sumDice(dice) };
}

const withoutCurrency = (amount: string) => amount.replace("T$", "").trim();

export const isFixedMoney = (amount: string) =>
  /^\d+$/.test(withoutCurrency(amount));

// Dinheiro da origem, como o livro o escreve: "2d6 T$", "T$ 6d12" ou "T$ 100".
export function rollMoney(amount: string, random = Math.random) {
  return isFixedMoney(amount)
    ? Number(withoutCurrency(amount))
    : rollNotation(withoutCurrency(amount), random).total;
}
