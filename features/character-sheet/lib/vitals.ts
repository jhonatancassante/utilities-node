// PV e PM do personagem na mesa. Guarda o que foi perdido, e não o atual: uma ficha
// sem este campo está inteira, e subir de nível aumenta o atual junto com o total.
export type Vitals = {
  hitPointsLost: number;
  manaLost: number;
  temporaryHitPoints: number;
  temporaryMana: number;
  // Habilidades de `activeAttackRules` que duram a cena e estão ligadas.
  activeEffects: string[];
};

// PM que as janelas de rolagem podem gastar; `spend` diz também em quê.
export type ManaPool = {
  available: number;
  spend: (cost: number, label: string) => void;
};

export const initialVitals: Vitals = {
  hitPointsLost: 0,
  manaLost: 0,
  temporaryHitPoints: 0,
  temporaryMana: 0,
  activeEffects: [],
};

const MAX_POINTS = 999_999;

export const isPoints = (value: unknown) =>
  Number.isInteger(value) &&
  (value as number) >= 0 &&
  (value as number) <= MAX_POINTS;

// Fora destes limites a ficha não abriria de novo.
export const toPoints = (value: number) =>
  Math.min(MAX_POINTS, Math.max(0, value));

export function isVitals(value: unknown) {
  const { activeEffects, ...points } = (value ?? {}) as Partial<Vitals>;

  return (
    Object.keys(initialVitals).every((key) =>
      Object.hasOwn(value as object, key),
    ) &&
    Object.values(points).every(isPoints) &&
    Array.isArray(activeEffects) &&
    activeEffects.every((id) => typeof id === "string")
  );
}

// Com sinal, o quanto muda; sem ele, `replaces` diz que é o valor novo.
export type Adjustment = { amount: number; replaces: boolean };

// "-5", "+3" ou "1.000"; `null` com outra coisa. O travessão é o que alguns teclados
// de celular escrevem no lugar do hífen.
export function parseAdjustment(text: string): Adjustment | null {
  const [, sign, digits] =
    /^\s*([+\-−–]?)\s*(\d{1,6}|\d{1,3}\.\d{3})\s*$/.exec(text) || [];

  if (!digits) {
    return null;
  }

  const amount = Number(digits.replace(".", ""));

  return { amount: sign && sign !== "+" ? -amount : amount, replaces: !sign };
}

export const adjust = (current: number, { amount, replaces }: Adjustment) =>
  replaces ? amount : current + amount;

// Os temporários são os primeiros a serem gastos (p. 106).
const spend = (temporary: number, amount: number) => {
  const fromTemporary = Math.min(temporary, amount);

  return { temporary: temporary - fromTemporary, rest: amount - fromTemporary };
};

// Dano ou cura. O que passa do total se perde, a não ser que uma habilidade o
// transforme em PV temporários, até `overflowLimit`.
export function changeHitPoints(
  vitals: Vitals,
  amount: number,
  overflowLimit = 0,
): Vitals {
  if (amount < 0) {
    const { temporary, rest } = spend(vitals.temporaryHitPoints, -amount);

    return {
      ...vitals,
      temporaryHitPoints: temporary,
      hitPointsLost: toPoints(vitals.hitPointsLost + rest),
    };
  }

  const excess = Math.max(0, amount - vitals.hitPointsLost);

  return {
    ...vitals,
    hitPointsLost: Math.max(0, vitals.hitPointsLost - amount),
    temporaryHitPoints: Math.max(
      vitals.temporaryHitPoints,
      Math.min(overflowLimit, vitals.temporaryHitPoints + excess),
    ),
  };
}

// Uma edição pode deixar o total menor do que os PM já gastos.
const getManaLost = ({ manaLost }: Vitals, total: number) =>
  Math.min(manaLost, total);

export const getAvailableMana = (vitals: Vitals, total: number) =>
  total - getManaLost(vitals, total) + vitals.temporaryMana;

// Quem chama confere antes, com `getAvailableMana`, se há PM para gastar.
export function changeMana(
  vitals: Vitals,
  amount: number,
  total: number,
): Vitals {
  const lost = getManaLost(vitals, total);

  if (amount < 0) {
    const { temporary, rest } = spend(vitals.temporaryMana, -amount);

    return {
      ...vitals,
      temporaryMana: temporary,
      manaLost: Math.min(total, lost + rest),
    };
  }

  return { ...vitals, manaLost: Math.max(0, lost - amount) };
}

type TurnEffect = {
  id: string;
  sustained: boolean;
  oneTurn: boolean;
  effect: { turnHitPoints?: number; turnTemporaryHitPoints?: number };
};

// Início do turno: o que só durava até aqui acaba, cada efeito sustentado custa 1 PM
// (sem PM, também acaba) e os que ficam curam.
export function startTurn(
  vitals: Vitals,
  effects: readonly TurnEffect[],
  totalMana: number,
  overflowLimit = 0,
): Vitals {
  let next = vitals;
  const ended = new Set<string>();

  for (const { id, sustained, oneTurn, effect } of effects) {
    if (oneTurn || (sustained && getAvailableMana(next, totalMana) < 1)) {
      ended.add(id);
      continue;
    }

    next = changeHitPoints(
      sustained ? changeMana(next, -1, totalMana) : next,
      effect.turnHitPoints || 0,
      overflowLimit,
    );
    next = {
      ...next,
      temporaryHitPoints: Math.max(
        next.temporaryHitPoints,
        effect.turnTemporaryHitPoints || 0,
      ),
    };
  }

  return {
    ...next,
    activeEffects: next.activeEffects.filter((id) => !ended.has(id)),
  };
}

// Morre com –10 PV ou com metade do total, negativa, o que for mais baixo (p. 236).
export const getDeathThreshold = (total: number) =>
  Math.min(-10, -Math.floor(total / 2));

export function getLifeStatus(vitals: Vitals, total: number) {
  const current = total - vitals.hitPointsLost;

  if (current > 0) {
    return "awake" as const;
  }

  return current <= getDeathThreshold(total)
    ? ("dead" as const)
    : ("dying" as const);
}
