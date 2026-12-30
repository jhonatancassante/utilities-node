import {
  itemEnchantments,
  type Enchantment,
  type EnchantmentEffects,
} from "@/features/character-sheet/lib/rules/data/enchantments.ts";

export type EnchantableKind =
  "weapon" | "armor" | "shield" | "esoteric" | "accessory";

// Encantos de itens mágicos (Livro Base pp. 333–334 e Heróis de Arton). Um
// item encantado funciona como um item superior, mas com encantos em vez de
// melhorias: menor 1 encanto, médio 2 e maior 3. Alguns encantos contam como
// dois. Bônus de encantos não se acumulam.
export const MAX_ENCHANTMENT_SLOTS = 3;

const priceIncrease: Record<number, number> = { 1: 18000, 2: 36000, 3: 72000 };
const craftIncrease: Record<number, number> = { 1: 10, 2: 15, 3: 20 };
const tierBySlots: Record<number, string> = {
  1: "menor",
  2: "médio",
  3: "maior",
};

// Itens gerais que aceitam encantos (Heróis: acessórios e esotéricos).
const ENCHANTABLE_ITEM_CATEGORIES = new Set(["esoteric", "tool", "clothing"]);

const targetsByAppliesTo: Record<Enchantment["appliesTo"], EnchantableKind[]> =
  {
    weapon: ["weapon"],
    "armor-shield": ["armor", "shield"],
    armor: ["armor", "shield"],
    shield: ["shield"],
    esoteric: ["esoteric"],
    accessory: ["accessory"],
  };

const kindLabels: Record<EnchantableKind, string> = {
  weapon: "armas",
  armor: "armaduras",
  shield: "escudos",
  esoteric: "esotéricos",
  accessory: "acessórios",
};

// Efeitos de ficha de encantos de Heróis de Arton (só os numéricos e fixos).
const heroesEnchantmentEffects: Record<string, EnchantmentEffects> = {
  singing: { skillBonuses: { performance: 2 } },
  horrid: { skillBonuses: { intimidation: 2 } },
  shadowy: { skillBonuses: { stealth: 2 } },
  astute: { skillBonuses: { insight: 5, perception: 5 } },
  authoritative: { skillBonuses: { intimidation: 2 } },
  immaculate: { skillBonuses: { diplomacy: 2 } },
  insinuating: { skillBonuses: { deception: 2 } },
};

const enchantmentById = new Map(
  itemEnchantments.map((enchantment) => [
    enchantment.id,
    {
      ...enchantment,
      effects:
        enchantment.effects || heroesEnchantmentEffects[enchantment.id] || {},
    },
  ]),
);

export function getEnchantment(id: string) {
  return enchantmentById.get(id) || null;
}

function normalize(text: string) {
  return String(text || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

// O pré-requisito dos encantos de Heróis é o nome do encanto; os do Livro
// Base já usam o id.
function prerequisiteMatches(prerequisite: string, enchantment: Enchantment) {
  return (
    prerequisite === enchantment.id ||
    normalize(prerequisite) === normalize(enchantment.name)
  );
}

export function getEnchantmentSlots(enchantment?: Enchantment | null) {
  return enchantment?.counts || 1;
}

export function countEnchantmentSlots(ids: string[] = []) {
  return ids.reduce(
    (total, id) => total + getEnchantmentSlots(getEnchantment(id)),
    0,
  );
}

export function getEnchantmentTier(slots: number) {
  return tierBySlots[slots] || null;
}

// Tipo de item que o encanto aceita: weapon, armor, shield, esoteric ou
// accessory (itens gerais). Devolve null quando a entrada não aceita encantos.
export function getEnchantableKind(
  type: string,
  catalogItem?: {
    magic?: boolean;
    specific?: boolean;
    category?: string;
  } | null,
): EnchantableKind | null {
  if (!catalogItem || catalogItem.magic || catalogItem.specific) {
    return null;
  }
  if (type === "weapon") {
    return "weapon";
  }
  if (type === "armor") {
    return catalogItem.category === "shield" ? "shield" : "armor";
  }
  if (type === "item") {
    if (catalogItem.category === "esoteric") {
      return "esoteric";
    }
    return ENCHANTABLE_ITEM_CATEGORIES.has(catalogItem.category!)
      ? "accessory"
      : null;
  }

  return null;
}

export function getEnchantmentOptions(kind: EnchantableKind) {
  return [...enchantmentById.values()].filter((enchantment) =>
    (targetsByAppliesTo[enchantment.appliesTo] || []).includes(kind),
  );
}

// Valida a lista de encantos de uma peça. Devolve a lista de erros.
export function validateEnchantments({
  ids = [],
  kind,
  label,
  specific,
}: {
  ids?: string[];
  kind?: EnchantableKind | null;
  label: string;
  specific?: boolean;
}): string[] {
  const errors: string[] = [];

  if (!ids.length) {
    return errors;
  }
  if (!kind || specific) {
    return [`${label} não pode receber encantos.`];
  }
  const selected = new Set(ids);

  if (selected.size !== ids.length) {
    errors.push(`${label} repete um encanto.`);
  }
  for (const id of selected) {
    const enchantment = getEnchantment(id);

    if (!enchantment) {
      errors.push(`${label} tem um encanto inexistente: ${id}.`);
      continue;
    }
    if (!(targetsByAppliesTo[enchantment.appliesTo] || []).includes(kind)) {
      errors.push(
        `${enchantment.name} só pode ser aplicado a ${
          kindLabels[
            targetsByAppliesTo[enchantment.appliesTo]?.[0] as EnchantableKind
          ] || "outro tipo de item"
        }, não a ${label}.`,
      );
    }
    if (enchantment.prerequisite) {
      const met = [...selected].some((otherId) => {
        const other = getEnchantment(otherId);

        return (
          other &&
          other.id !== enchantment.id &&
          (enchantment.prerequisite === "outro encanto" ||
            prerequisiteMatches(enchantment.prerequisite!, other))
        );
      });

      if (!met) {
        errors.push(
          `${enchantment.name} exige o encanto ${
            enchantment.prerequisite === "outro encanto"
              ? "de outro tipo"
              : getEnchantment(enchantment.prerequisite)?.name ||
                enchantment.prerequisite
          } em ${label}.`,
        );
      }
    }
  }
  if (countEnchantmentSlots(ids) > MAX_ENCHANTMENT_SLOTS) {
    errors.push(
      `${label} só comporta ${MAX_ENCHANTMENT_SLOTS} encantos (alguns contam como dois).`,
    );
  }

  return errors;
}

// Preço e CD de fabricação adicionais pelos encantos (Tabela 8-7).
export function getEnchantmentCost(ids: string[] = []) {
  const slots = Math.min(MAX_ENCHANTMENT_SLOTS, countEnchantmentSlots(ids));

  return {
    slots,
    tier: getEnchantmentTier(slots),
    price: priceIncrease[slots] || 0,
    craftDifficulty: craftIncrease[slots] || 0,
  };
}

// Efeitos de ficha dos encantos de uma peça. `kind` escolhe a versão da peça
// quando o valor difere entre armaduras e escudos. Bônus de encantos não se
// acumulam: vale o maior de cada estatística.
export function collectEnchantmentEffects(
  ids: string[] = [],
  kind?: string | null,
) {
  const result = {
    defenseBonus: 0,
    magicResistance: 0,
    damageReduction: 0,
    ignoreExtraDamageChance: 0,
    skillBonuses: {} as Record<string, number>,
    damageReductionByType: {} as Record<string, number>,
    attackBonus: 0,
    damageBonus: 0,
  };
  type SummedKey = Exclude<
    keyof typeof result,
    "skillBonuses" | "damageReductionByType"
  >;
  const keepMax = <Key extends string>(
    target: { [K in NoInfer<Key>]?: number },
    key: Key,
    value: number,
  ) => {
    target[key] = Math.max(target[key] || 0, value);
  };

  for (const id of ids) {
    const enchantment = getEnchantment(id);

    if (!enchantment) {
      continue;
    }
    for (const effects of [
      enchantment.effects,
      enchantment.pieceEffects?.[kind as "armor" | "shield"],
    ]) {
      for (const [key, value] of Object.entries(effects || {})) {
        if (key === "skillBonuses" || key === "damageReductionByType") {
          for (const [innerKey, amount] of Object.entries(
            value as Record<string, number>,
          )) {
            keepMax(result[key], innerKey, amount);
          }
        } else if (typeof value === "number") {
          keepMax(result, key as SummedKey, value);
        }
      }
    }
  }

  return result;
}
