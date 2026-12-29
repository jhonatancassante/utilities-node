import type { Requirement } from "@/features/character-sheet/lib/rules/choices.ts";

// Requisito: possuir Ataque Furtivo com pelo menos `dice` dados (Nd6).
export function sneakAttackAtLeast(dice: number): Requirement {
  const options: Requirement[] = [];

  for (let amount = dice; amount <= 10; amount += 1) {
    options.push({ classFeature: `sneak-attack-${amount}d6` });
  }

  return { any: options };
}
