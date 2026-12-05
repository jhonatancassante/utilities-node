export const initialMoneyByLevel = Object.freeze({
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
  return Array.from({ length: 4 }, () => Math.floor(random() * 6) + 1).reduce(
    (total, die) => total + die,
    0,
  );
}
