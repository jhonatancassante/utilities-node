import { baseEnchantments } from "./base-enchantments.js";
import { heroesCurses } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/curses.js";
import { heroesOfArtonEnchantments } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/enchantments.js";

// Encantos de itens mágicos de armas, armaduras e escudos, esotéricos e
// acessórios. Cada encanto traz `appliesTo`, o texto do efeito e, quando há,
// o encanto exigido em `prerequisite`.
export const itemEnchantments = Object.freeze([
  ...baseEnchantments,
  ...heroesOfArtonEnchantments,
]);

// Maldições de itens amaldiçoados (até 3 por item), reference-only.
export const itemCurses = heroesCurses;
