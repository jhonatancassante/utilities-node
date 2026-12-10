import { heroesOfArtonEnchantments } from "./books/herois-de-arton/enchantments.js";

// Encantos de itens mágicos de armas, armaduras e escudos, esotéricos e
// acessórios. Cada encanto traz `appliesTo`, o texto do efeito e, quando há,
// o encanto exigido em `prerequisite`.
export const itemEnchantments = Object.freeze([...heroesOfArtonEnchantments]);
