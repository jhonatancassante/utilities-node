import { craftMatches } from "@/features/character-sheet/lib/rules/craft.ts";
import {
  calculateSuperiorItemCrafting,
  getCompatibleMaterials,
  getSuperiorItemPriceIncrease,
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

export type CraftSkill = {
  id: string;
  name: string;
  score: number | null | undefined;
};

// Ofício do Mosteiro: o artesão também faz vestuário, e itens com uma melhoria.
const MONASTERY_CRAFT = "monastery-craft";

// O que o personagem fabrica, cada item com a perícia usada. Ofício só se usa com
// treinamento, e cada um tem as suas categorias (p. 121).
export function getCraftableItems(
  skills: readonly CraftSkill[],
  abilities: readonly string[],
) {
  const findSkill = (craft: string) =>
    skills.find(
      ({ name, score }) => score != null && craftMatches(name, craft),
    );

  return craftableItems.flatMap((item) => {
    const skill =
      (item.category === "clothing" &&
        abilities.includes(MONASTERY_CRAFT) &&
        findSkill("artisan")) ||
      findSkill(CATEGORY_CRAFTS[item.category]!);

    return skill ? [{ ...item, skill }] : [];
  });
}

// Só estas categorias recebem melhorias (p. 164).
const IMPROVABLE_CATEGORIES = [
  "weapon",
  "armor",
  "shield",
  "tool",
  "clothing",
  "esoteric",
];

export const isImprovable = ({ category }: Pick<CraftableItem, "category">) =>
  IMPROVABLE_CATEGORIES.includes(category);

// Habilidades, além de Fabricar Item Superior (p. 68), que deixam fazer itens com
// melhorias. `again` é o ganho de quem já aprendeu de outro jeito.
const SUPERIOR_ABILITIES: readonly {
  id: string;
  categories: readonly string[];
  // Cada poder com este começo, além do próprio, dá uma melhoria a mais.
  extraPrefix?: string;
  again?: "cheaper" | "faster";
}[] = [
  {
    id: "hobgoblin-metallurgy",
    categories: ["weapon", "armor"],
    again: "cheaper",
  },
  { id: "armeiro-armado", categories: ["weapon"], again: "cheaper" },
  {
    id: "forjador-virtude-do-forjador",
    categories: ["weapon"],
    extraPrefix: "forjador-",
    again: "faster",
  },
  { id: MONASTERY_CRAFT, categories: ["tool", "esoteric", "clothing"] },
];

// Quantas melhorias o personagem sabe pôr no item e o que ele economiza nelas.
export function getSuperiorCrafting(
  { category }: Pick<CraftableItem, "category">,
  abilities: readonly string[],
) {
  const inventor = Math.max(
    0,
    ...abilities.map((id) =>
      Number(/^craft-superior-item-(\d)$/.exec(id)?.[1] ?? 0),
    ),
  );
  const others = SUPERIOR_ABILITIES.filter(
    ({ id, categories }) =>
      abilities.includes(id) && categories.includes(category),
  );
  const learnedTwice = others.length + Math.min(inventor, 1) > 1;
  const gains = (again: "cheaper" | "faster") =>
    learnedTwice && others.some((other) => other.again === again);

  return {
    maximum: Math.max(
      inventor,
      ...others.map(({ extraPrefix }) =>
        extraPrefix
          ? Math.min(
              4,
              new Set(abilities.filter((id) => id.startsWith(extraPrefix)))
                .size,
            )
          : 1,
      ),
    ),
    cheaper: gains("cheaper"),
    faster: gains("faster"),
  };
}

export const getCraftMaterials = (item: CraftableItem) =>
  isImprovable(item)
    ? getCompatibleMaterials({
        itemCategory: item.category,
        itemId: item.itemId,
        armorCategory: item.armorCategory,
      })
    : [];

// Preço, matéria-prima, CD e tempo para fabricar o item. O material especial é uma
// das `improvements`.
export function planCrafting(
  item: CraftableItem,
  {
    improvements = 0,
    materialId,
    cheaper = false,
    faster = false,
  }: {
    improvements?: number;
    materialId?: string;
    cheaper?: boolean;
    faster?: boolean;
  },
) {
  const plan = calculateSuperiorItemCrafting({
    basePrice: item.price,
    improvementCount: improvements,
    itemCategory: item.category,
    armorCategory: item.armorCategory,
    materialId,
    baseDifficultyClass: item.difficulty,
  });
  const improvementPrice = getSuperiorItemPriceIncrease(improvements);

  return {
    ...plan,
    craftingCost: cheaper
      ? Math.floor((plan.price - improvementPrice) / 3 + improvementPrice / 4)
      : plan.craftingCost,
    time: item.consumable
      ? "1 dia"
      : improvements === 0
        ? "1 semana"
        : faster
          ? "15 dias"
          : "1 mês",
  };
}
