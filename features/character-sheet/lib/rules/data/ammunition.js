import { SOURCE_BASE_BOOK, SOURCE_THREATS_OF_ARTON } from "./sources.js";

const baseAmmunition = [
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

export const ammunition = Object.freeze([
  ...baseAmmunition,
  {
    id: "darts",
    source: SOURCE_THREATS_OF_ARTON,
    sourcePage: 394,
    name: "Dardos de zarabatana (20)",
    price: 2,
    spaces: 0.5,
  },
]);
