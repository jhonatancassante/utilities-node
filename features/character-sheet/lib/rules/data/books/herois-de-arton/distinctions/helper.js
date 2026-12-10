// Requisito: possuir Ataque Furtivo com pelo menos `dice` dados (Nd6).
export function sneakAttackAtLeast(dice) {
  const options = [];

  for (let amount = dice; amount <= 10; amount += 1) {
    options.push({ classFeature: `sneak-attack-${amount}d6` });
  }

  return { any: options };
}
