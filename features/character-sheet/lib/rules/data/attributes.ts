export type AttributeId =
  | "strength"
  | "dexterity"
  | "constitution"
  | "intelligence"
  | "wisdom"
  | "charisma";

export type Attributes = Record<AttributeId, number>;
export type AttributeModifiers = Partial<Attributes>;

export type CreatureSize =
  "tiny" | "small" | "medium" | "large" | "huge" | "colossal";

type AttributeRules = {
  names: AttributeId[];
  labels: Record<AttributeId, string>;
  pointBuyCosts: Record<number, number>;
  pointBuyStartingPoints: number;
  khalmyrValues: number[];
  rollTable: { minimum: number; maximum: number; value: number }[];
};

export const sizeModifiers: Record<
  CreatureSize,
  { stealth: number; combatManeuvers: number }
> = Object.freeze({
  tiny: { stealth: 5, combatManeuvers: -5 },
  small: { stealth: 2, combatManeuvers: -2 },
  medium: { stealth: 0, combatManeuvers: 0 },
  large: { stealth: -2, combatManeuvers: 2 },
  huge: { stealth: -5, combatManeuvers: 5 },
  colossal: { stealth: -10, combatManeuvers: 10 },
});

export const attributes: Readonly<AttributeRules> =
  Object.freeze<AttributeRules>({
    names: [
      "strength",
      "dexterity",
      "constitution",
      "intelligence",
      "wisdom",
      "charisma",
    ],
    labels: {
      strength: "Força",
      dexterity: "Destreza",
      constitution: "Constituição",
      intelligence: "Inteligência",
      wisdom: "Sabedoria",
      charisma: "Carisma",
    },
    pointBuyCosts: {
      "-1": -1,
      0: 0,
      1: 1,
      2: 2,
      3: 4,
      4: 7,
    },
    pointBuyStartingPoints: 10,
    // Método Khalmyr (Heróis de Arton, p. 281): valores fixos, sem rolagem.
    khalmyrValues: [3, 3, 2, 1, 0, -1],
    rollTable: [
      { minimum: 3, maximum: 7, value: -2 },
      { minimum: 8, maximum: 9, value: -1 },
      { minimum: 10, maximum: 11, value: 0 },
      { minimum: 12, maximum: 13, value: 1 },
      { minimum: 14, maximum: 15, value: 2 },
      { minimum: 16, maximum: 17, value: 3 },
      { minimum: 18, maximum: 18, value: 4 },
    ],
  });
