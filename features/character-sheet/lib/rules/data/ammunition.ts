import {
  SOURCE_BASE_BOOK,
  SOURCE_HEROES_OF_ARTON,
  SOURCE_THREATS_OF_ARTON,
  type SourceId,
} from "./sources.ts";

export type Ammunition = {
  id: string;
  source: SourceId;
  sourcePage?: number;
  name: string;
  price: number;
  spaces: number;
};

const baseAmmunition: Ammunition[] = [
  {
    id: "bullets",
    source: SOURCE_BASE_BOOK,
    name: "Balas (20)",
    price: 20,
    spaces: 1,
  },
  {
    id: "arrows",
    source: SOURCE_BASE_BOOK,
    name: "Flechas (20)",
    price: 1,
    spaces: 1,
  },
  {
    id: "stones",
    source: SOURCE_BASE_BOOK,
    name: "Pedras (20)",
    price: 0.5,
    spaces: 1,
  },
  {
    id: "bolts",
    source: SOURCE_BASE_BOOK,
    name: "Virotes (20)",
    price: 2,
    spaces: 1,
  },
];

export const ammunition: readonly Ammunition[] = Object.freeze([
  ...baseAmmunition,
  {
    id: "darts",
    source: SOURCE_THREATS_OF_ARTON,
    sourcePage: 394,
    name: "Dardos de zarabatana (20)",
    price: 2,
    spaces: 0.5,
  },
  {
    id: "iron-ball",
    source: SOURCE_HEROES_OF_ARTON,
    sourcePage: 218,
    name: "Bola de ferro (1)",
    price: 5,
    spaces: 0.5,
  },
  ...(
    [
      ["whistling-arrows", "Flechas assobiadoras (20)", 20],
      ["hunting-arrows", "Flechas de caça (20)", 10],
      ["heavy-arrows", "Flechas pesadas (20)", 10],
      ["heavy-bolts", "Virotes pesados (20)", 20],
    ] satisfies [id: string, name: string, price: number][]
  ).map(([id, name, price]) => ({
    id,
    source: SOURCE_HEROES_OF_ARTON,
    sourcePage: 224,
    name,
    price,
    spaces: 1,
  })),
]);
