import { heroesOfArtonArmors } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/armors.ts";
import { threatsOfArtonArmors } from "@/features/character-sheet/lib/rules/data/books/ameacas-de-arton/armors.ts";
import { buildThreatsOfArtonMagicArmors } from "@/features/character-sheet/lib/rules/data/books/ameacas-de-arton/magic-items.ts";
import { buildHeroesMagicArmors } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/magic-weapons-armors.ts";
import { buildBaseMagicArmors } from "./base-magic-weapons-armors.ts";
import type { SkillBonuses } from "./skills.ts";
import { SOURCE_BASE_BOOK, type SourceId } from "./sources.ts";
import type { AttributeModifiers } from "./attributes.ts";

export type Armor = {
  id: string;
  source: SourceId;
  sourcePage?: number;
  name: string;
  category: "light" | "heavy" | "shield";
  price: number;
  spaces: number;
  defenseBonus: number;
  armorPenalty: number;
  maxDexterityInDefense?: number;
  ignoresMovementPenalty?: boolean;
  shieldHands?: number;
  shieldAttack?: { damage: string; damageType: string; critical: string };
  savingThrowBonuses?: SkillBonuses;
  skillBonuses?: SkillBonuses;
  attributeBonuses?: AttributeModifiers;
  damageReduction?: number;
  damageReductionByType?: Record<string, number>;
  magicResistance?: number;
  effect?: string;
  // Armadura mágica específica, feita sobre uma comum (`baseId`).
  baseId?: string;
  magic?: boolean;
  specific?: boolean;
  grade?: string;
  cannotHaveSpecialMaterial?: boolean;
  // Perícias em que a penalidade da própria peça não vale.
  ignoreArmorPenalty?: string[];
};

const baseArmors: Armor[] = [
  {
    id: "padded-armor",
    source: SOURCE_BASE_BOOK,
    name: "Armadura acolchoada",
    category: "light",
    price: 5,
    defenseBonus: 1,
    armorPenalty: 0,
    spaces: 2,
    // A túnica acolchoada protege o corpo todo: +2 em Fortitude enquanto vestida.
    savingThrowBonuses: { fortitude: 2 },
  },
  {
    id: "leather-armor",
    source: SOURCE_BASE_BOOK,
    name: "Armadura de couro",
    category: "light",
    price: 20,
    defenseBonus: 2,
    armorPenalty: 0,
    spaces: 2,
  },
  {
    id: "studded-leather",
    source: SOURCE_BASE_BOOK,
    name: "Couro batido",
    category: "light",
    price: 35,
    defenseBonus: 3,
    armorPenalty: -1,
    spaces: 2,
  },
  {
    id: "fur-armor",
    source: SOURCE_BASE_BOOK,
    name: "Gibão de peles",
    category: "light",
    price: 25,
    defenseBonus: 4,
    armorPenalty: -3,
    spaces: 2,
  },
  {
    id: "breastplate",
    source: SOURCE_BASE_BOOK,
    name: "Couraça",
    category: "light",
    price: 500,
    defenseBonus: 5,
    armorPenalty: -4,
    spaces: 2,
  },
  {
    id: "scale-mail",
    source: SOURCE_BASE_BOOK,
    name: "Brunea",
    category: "heavy",
    price: 50,
    defenseBonus: 5,
    armorPenalty: -2,
    spaces: 5,
  },
  {
    id: "chainmail",
    source: SOURCE_BASE_BOOK,
    name: "Cota de malha",
    category: "heavy",
    price: 150,
    defenseBonus: 6,
    armorPenalty: -2,
    spaces: 5,
  },
  {
    id: "splint-mail",
    source: SOURCE_BASE_BOOK,
    name: "Loriga segmentada",
    category: "heavy",
    price: 250,
    defenseBonus: 7,
    armorPenalty: -3,
    spaces: 5,
  },
  {
    id: "half-plate",
    source: SOURCE_BASE_BOOK,
    name: "Meia armadura",
    category: "heavy",
    price: 600,
    defenseBonus: 8,
    armorPenalty: -4,
    spaces: 5,
  },
  {
    id: "full-plate",
    source: SOURCE_BASE_BOOK,
    name: "Armadura completa",
    category: "heavy",
    price: 3000,
    defenseBonus: 10,
    armorPenalty: -5,
    spaces: 5,
  },
  {
    id: "light-shield",
    source: SOURCE_BASE_BOOK,
    shieldAttack: { damage: "1d4", damageType: "impact", critical: "x2" },
    name: "Escudo leve",
    category: "shield",
    price: 5,
    defenseBonus: 1,
    armorPenalty: -1,
    spaces: 1,
  },
  {
    id: "heavy-shield",
    source: SOURCE_BASE_BOOK,
    shieldAttack: { damage: "1d6", damageType: "impact", critical: "x2" },
    name: "Escudo pesado",
    category: "shield",
    price: 15,
    defenseBonus: 2,
    armorPenalty: -2,
    spaces: 2,
  },
];

export const armors: readonly Armor[] = Object.freeze([
  ...baseArmors,
  ...buildBaseMagicArmors(baseArmors),
  ...threatsOfArtonArmors,
  ...heroesOfArtonArmors,
  ...buildThreatsOfArtonMagicArmors(baseArmors),
  ...buildHeroesMagicArmors([...baseArmors, ...heroesOfArtonArmors]),
]);
