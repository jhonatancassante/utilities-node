import type { SkillBonuses } from "./skills.ts";
import type { SourceId } from "./sources.ts";
import { baseEnchantments } from "./base-enchantments.ts";
import { heroesCurses } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/curses.ts";
import { heroesOfArtonEnchantments } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/enchantments.ts";

export type EnchantmentEffects = {
  attackBonus?: number;
  damageBonus?: number;
  defenseBonus?: number;
  magicResistance?: number;
  skillBonuses?: SkillBonuses;
  damageReductionByType?: Record<string, number>;
  // Perícias em que a penalidade de armadura do item não vale.
  ignoreArmorPenalty?: string[];
};

type EnchantmentPieceEffects = {
  ignoreExtraDamageChance?: number;
  damageReduction?: number;
};

export type Enchantment = {
  id: string;
  name: string;
  source: SourceId;
  sourcePage: number;
  appliesTo:
    "weapon" | "armor-shield" | "armor" | "shield" | "esoteric" | "accessory";
  description: string;
  effects?: EnchantmentEffects;
  pieceEffects?: {
    armor: EnchantmentPieceEffects;
    shield: EnchantmentPieceEffects;
  };
  // Quantos encantos ele ocupa no item (padrão: 1).
  counts?: number;
  prerequisite?: string;
};

export type ItemCurse = {
  id: string;
  name: string;
  source: SourceId;
  sourcePage: number;
  appliesTo: "weapon" | "equipment" | "both";
  description: string;
};

// Encantos de itens mágicos de armas, armaduras e escudos, esotéricos e
// acessórios. Cada encanto traz `appliesTo`, o texto do efeito e, quando há,
// o encanto exigido em `prerequisite`.
export const itemEnchantments: readonly Enchantment[] = Object.freeze([
  ...baseEnchantments,
  ...heroesOfArtonEnchantments,
]);

// Maldições de itens amaldiçoados (até 3 por item), reference-only.
export const itemCurses = heroesCurses;
