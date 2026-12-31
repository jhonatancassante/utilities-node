import { CRAFT_OPTIONS } from "@/features/character-sheet/lib/rules/craft.ts";
import {
  calculateSuperiorItemCrafting,
  getCompatibleMaterials,
} from "@/features/character-sheet/lib/rules/equipment.ts";
import {
  inventoryOptions,
  type InventoryOption,
} from "@/features/character-sheet/lib/rules/inventory-catalog.ts";

// CD de cada tipo de item (Livro Base, p. 121): 15 para os simples e 20 para os
// complexos. Tipo que não está aqui não se fabrica com Ofício.
const ITEM_DIFFICULTIES: Readonly<Record<string, 15 | 20>> = {
  adventure: 15,
  "alchemical-preparation": 15,
  "alchemical-catalyst": 15,
  food: 15,
  "animal-equipment": 15,
  tool: 20,
  clothing: 20,
  esoteric: 20,
  poison: 20,
};
const CONSUMABLES = [
  "ammunition",
  "alchemical-preparation",
  "alchemical-catalyst",
  "food",
  "poison",
];

// O Ofício que fabrica cada categoria (p. 121).
const CATEGORY_CRAFTS: Readonly<Record<string, string>> = {
  weapon: "armorer",
  armor: "armorer",
  shield: "armorer",
  ammunition: "armorer",
  adventure: "artisan",
  tool: "artisan",
  esoteric: "artisan",
  "animal-equipment": "artisan",
  "alchemical-preparation": "alchemist",
  "alchemical-catalyst": "alchemist",
  poison: "alchemist",
  food: "cook",
  clothing: "tailor",
};

export const getItemCraft = ({ category }: Pick<CraftableItem, "category">) =>
  CRAFT_OPTIONS.find(({ id }) => id === CATEGORY_CRAFTS[category])!;

// Sem instrumentos de ofício, –5; o goblin Engenhoso não perde nada e ganha +2
// com eles.
export function getCraftToolBonus({
  hasTools,
  ingenious,
}: {
  hasTools: boolean;
  ingenious: boolean;
}) {
  if (hasTools) {
    return ingenious ? 2 : 0;
  }

  return ingenious ? 0 : -5;
}

export type CraftableItem = {
  key: string;
  itemId: string;
  name: string;
  price: number;
  // Categoria nas regras de melhorias (weapon, armor, shield, esoteric...).
  category: string;
  armorCategory?: string;
  difficulty: 15 | 20;
  consumable: boolean;
};

function toCraftable(option: InventoryOption): CraftableItem[] {
  const price = option.price ?? 0;

  if (price <= 0 || ("magic" in option && option.magic)) {
    return [];
  }

  const base = {
    key: `${option.type}:${option.id}`,
    itemId: option.id,
    name: option.name,
    price,
  };

  if ("proficiency" in option) {
    return [
      {
        ...base,
        category: "weapon",
        difficulty: option.proficiency === "simple" ? 15 : 20,
        consumable: false,
      },
    ];
  }
  if ("defenseBonus" in option) {
    const shield = option.category === "shield";

    return [
      {
        ...base,
        category: shield ? "shield" : "armor",
        armorCategory: shield ? undefined : option.category,
        difficulty: option.category === "heavy" ? 20 : 15,
        consumable: false,
      },
    ];
  }

  const category =
    option.type === "ammunition"
      ? "ammunition"
      : "category" in option
        ? option.category
        : "";
  const difficulty =
    category === "ammunition" ? 15 : ITEM_DIFFICULTIES[category];

  return difficulty
    ? [
        {
          ...base,
          category,
          difficulty,
          consumable: CONSUMABLES.includes(category),
        },
      ]
    : [];
}

export const craftableItems = inventoryOptions.flatMap(toCraftable);

// Quantas melhorias o personagem sabe fazer: Fabricar Item Superior (p. 68).
export function getMaximumImprovements(features: readonly string[]) {
  return Math.max(
    0,
    ...features.map((id) =>
      Number(/^craft-superior-item-(\d)$/.exec(id)?.[1] ?? 0),
    ),
  );
}

export const getCraftMaterials = (item: CraftableItem) =>
  getCompatibleMaterials({
    itemCategory: item.category,
    itemId: item.itemId,
    armorCategory: item.armorCategory,
  });

// Preço, matéria-prima, CD e tempo para fabricar o item.
export function planCrafting(
  item: CraftableItem,
  {
    improvements = 0,
    materialId,
  }: { improvements?: number; materialId?: string },
) {
  return {
    ...calculateSuperiorItemCrafting({
      basePrice: item.price,
      improvementCount: improvements,
      itemCategory: item.category,
      armorCategory: item.armorCategory,
      materialId,
      baseDifficultyClass: item.difficulty,
    }),
    time: item.consumable ? "1 dia" : improvements ? "1 mês" : "1 semana",
  };
}
