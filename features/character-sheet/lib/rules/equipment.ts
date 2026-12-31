import { ammunition } from "@/features/character-sheet/lib/rules/data/ammunition.ts";
import {
  armors,
  type Armor,
} from "@/features/character-sheet/lib/rules/data/armors.ts";
import type {
  AttributeId,
  AttributeModifiers,
} from "@/features/character-sheet/lib/rules/data/attributes.ts";
import {
  itemImprovements,
  superiorItemDifficultyIncreases,
  superiorItemPriceIncreases,
} from "@/features/character-sheet/lib/rules/data/item-improvements.ts";
import { equipmentItems } from "@/features/character-sheet/lib/rules/data/items.ts";
import { materialEffects } from "@/features/character-sheet/lib/rules/data/material-effects.ts";
import { specialMaterials } from "@/features/character-sheet/lib/rules/data/special-materials.ts";
import { weapons } from "@/features/character-sheet/lib/rules/data/weapons.ts";
import type { DraftEquipment, EquipmentEntry } from "./creation-draft.ts";
import { getEnchantment } from "./enchantments.ts";
import { createIssues } from "./issues.ts";
import { COINS_PER_SPACE, calculateEquipmentEffects } from "./equipment-use.ts";
import {
  WEAPON_PROFICIENCY_PENALTY,
  isArmorProficient,
  isWeaponProficient,
  type Proficiencies,
} from "./proficiency.ts";

const improvementById = Object.fromEntries(
  itemImprovements.map((improvement) => [improvement.id, improvement]),
);
const materialById = Object.fromEntries(
  specialMaterials.map((material) => [material.id, material]),
);

// `itemCategory`: weapon, esoteric, shield, armor...; `armorCategory`: light,
// heavy ou shield.
type ItemKind = { itemCategory: string; armorCategory?: string };

function getMaterialPriceKey(itemCategory: string, armorCategory?: string) {
  if (itemCategory === "weapon") {
    return "weapon";
  }
  if (itemCategory === "esoteric") {
    return "esoteric";
  }
  if (itemCategory === "shield") {
    return "shield";
  }
  if (itemCategory === "armor") {
    return armorCategory === "heavy" ? "heavyArmor" : "lightArmor";
  }
  return null;
}

export function getSuperiorItemPriceIncrease(improvementCount: number) {
  if (
    !Number.isInteger(improvementCount) ||
    improvementCount < 0 ||
    improvementCount > 4
  ) {
    throw new Error(
      "O número de melhorias deve ser um inteiro entre zero e quatro.",
    );
  }

  return improvementCount === 0
    ? 0
    : // A tabela cobre de uma a quatro melhorias.
      superiorItemPriceIncreases[improvementCount]!;
}

export function validateItemImprovements({
  itemCategory,
  itemId,
  armorCategory,
  itemModifiesSkill = false,
  improvementIds = [],
  materialId,
}: ItemKind & {
  itemId?: string;
  itemModifiesSkill?: boolean;
  improvementIds?: string[];
  materialId?: string;
}) {
  const errors: string[] = [];
  const selected = new Set(improvementIds);

  if (selected.size !== improvementIds.length) {
    errors.push("Uma mesma melhoria não pode ser aplicada mais de uma vez.");
  }

  if (improvementIds.length > 4) {
    errors.push("Um item superior pode possuir no máximo quatro melhorias.");
  }

  for (const improvementId of improvementIds) {
    const improvement = improvementById[improvementId];

    if (!improvement) {
      errors.push(`Melhoria não encontrada: ${improvementId}.`);
      continue;
    }

    if (
      !improvement.categories.includes("any") &&
      !improvement.categories.includes(itemCategory)
    ) {
      errors.push(
        `A melhoria ${improvement.name} não pode ser aplicada a esta categoria de item.`,
      );
    }

    for (const requirement of improvement.requires || []) {
      if (!selected.has(requirement)) {
        errors.push(
          `${improvement.name} exige a melhoria ${improvementById[requirement]!.name}.`,
        );
      }
    }

    if (
      improvement.requiresAnyOf &&
      !improvement.requiresAnyOf.some((id) => selected.has(id))
    ) {
      errors.push(
        `${improvement.name} exige ${improvement.requiresAnyOf
          .map((id) => improvementById[id]!.name)
          .join(" ou ")}.`,
      );
    }

    for (const incompatible of improvement.incompatible || []) {
      if (selected.has(incompatible)) {
        errors.push(
          `${improvement.name} não pode ser combinada com ${improvementById[incompatible]!.name}.`,
        );
      }
    }

    if (improvement.requiresAnyOtherImprovement && improvementIds.length < 2) {
      errors.push(`${improvement.name} exige outra melhoria no mesmo item.`);
    }

    if (
      improvement.requiresHeavyArmor &&
      (itemCategory !== "armor" || armorCategory !== "heavy")
    ) {
      errors.push(`${improvement.name} exige uma armadura pesada.`);
    }

    if (improvement.requiresSkillModifyingItem && !itemModifiesSkill) {
      errors.push(
        "A melhoria Aprimorado exige uma ferramenta ou peça de vestuário que modifique uma perícia.",
      );
    }
  }

  if (materialId && !selected.has("special-material")) {
    errors.push(
      "A escolha de material especial exige a melhoria Material Especial.",
    );
  }

  if (selected.has("special-material") && !materialId) {
    errors.push("Escolha o material especial do item.");
  }

  if (materialId && !materialById[materialId]) {
    errors.push(`Material especial não encontrado: ${materialId}.`);
  }

  if (
    materialId &&
    ["armor", "shield"].includes(itemCategory) &&
    armors.find((entry) => entry.id === itemId)?.cannotHaveSpecialMaterial
  ) {
    errors.push("Este item não pode receber a melhoria material especial.");
  }

  if (materialId && materialById[materialId]) {
    const material = materialById[materialId];
    const priceKey = getMaterialPriceKey(itemCategory, armorCategory);

    if (
      !priceKey ||
      material.additionalPrice[priceKey] === null ||
      material.additionalPrice[priceKey] === undefined
    ) {
      errors.push(
        `${material.name} não pode ser aplicado a esta categoria de item.`,
      );
    }

    if (
      material.compatibleWeaponIds &&
      itemCategory === "weapon" &&
      !material.compatibleWeaponIds.includes(itemId!)
    ) {
      errors.push(`${material.name} não é compatível com esta arma.`);
    }

    if (
      material.compatibleShieldIds &&
      itemCategory === "shield" &&
      !material.compatibleShieldIds.includes(itemId!)
    ) {
      errors.push(`${material.name} não é compatível com este escudo.`);
    }
  }

  if (selected.has("telescopic-sight")) {
    const weapon = weapons.find((entry) => entry.id === itemId);

    if (
      !weapon ||
      weapon.group !== "ranged" ||
      !weapon.ammunition ||
      itemId === "sling"
    ) {
      errors.push("Mira Telescópica exige uma arma de disparo, exceto funda.");
    }
  }

  return { valid: errors.length === 0, errors };
}

type SuperiorItemInput = ItemKind & {
  basePrice: number;
  improvementCount: number;
  materialId?: string;
};

export function calculateSuperiorItemPrice({
  basePrice,
  improvementCount,
  itemCategory,
  armorCategory,
  materialId,
}: SuperiorItemInput) {
  if (!Number.isFinite(basePrice) || basePrice < 0) {
    throw new Error("O preço-base do item deve ser um número não negativo.");
  }

  const improvementIncrease = getSuperiorItemPriceIncrease(improvementCount);
  const material = materialId ? materialById[materialId] : null;

  if (materialId && !material) {
    throw new Error(`Material especial não encontrado: ${materialId}.`);
  }

  const priceKey = getMaterialPriceKey(itemCategory, armorCategory);
  const materialIncrease = material ? material.additionalPrice[priceKey!] : 0;

  if (materialIncrease === null || materialIncrease === undefined) {
    throw new Error(
      "O material especial não pode ser aplicado a esta categoria de item.",
    );
  }

  return basePrice + improvementIncrease + materialIncrease;
}

export function calculateSuperiorItemCrafting({
  basePrice,
  improvementCount,
  itemCategory,
  armorCategory,
  materialId,
  baseDifficultyClass,
}: SuperiorItemInput & { baseDifficultyClass: number }) {
  if (![15, 20].includes(baseDifficultyClass)) {
    throw new Error("A CD-base de fabricação deve ser 15 ou 20.");
  }

  const price = calculateSuperiorItemPrice({
    basePrice,
    improvementCount,
    itemCategory,
    armorCategory,
    materialId,
  });

  return {
    price,
    craftingCost: Math.floor(price / 3),
    difficultyClass:
      baseDifficultyClass +
      (superiorItemDifficultyIncreases[improvementCount] ?? 0),
  };
}

// Materiais especiais que podem ser aplicados a um item (categoria weapon,
// esoteric, shield ou armor), respeitando preço, armas e escudos compatíveis.
export function getCompatibleMaterials({
  itemCategory,
  itemId,
  armorCategory,
}: ItemKind & { itemId?: string }) {
  return specialMaterials.filter(
    (material) =>
      validateItemImprovements({
        itemCategory,
        itemId,
        armorCategory,
        improvementIds: ["special-material"],
        materialId: material.id,
      }).valid,
  );
}

// Os materiais que o item aceita, com o preço a mais e o que fazem nele.
export function getMaterialOptions(kind: ItemKind & { itemId?: string }) {
  const key = getMaterialPriceKey(kind.itemCategory, kind.armorCategory);

  return getCompatibleMaterials(kind).map(
    ({ id, name, source, additionalPrice, effect }) => {
      const price = key && additionalPrice[key];
      const text =
        key === "weapon" || key === "esoteric"
          ? effect[key]
          : (key === "shield" && effect.shield) || effect.armor;

      return {
        id,
        name,
        source,
        description: [
          price
            ? `T$ ${price.toLocaleString("pt-BR")} a mais.`
            : "Preço a combinar com o mestre.",
          text,
          effect.any,
        ]
          .filter(Boolean)
          .join(" "),
      };
    },
  );
}

const equipmentCatalogs: Record<
  string,
  readonly { id: string; spaces: number | null }[]
> = {
  weapon: weapons,
  armor: armors,
  item: equipmentItems,
  ammunition,
};

// Espaços de um item considerando material (mitral reduz 1, mínimo 1) e o poder
// Inventário Organizado (itens de meio espaço passam a ocupar um quarto).
function getItemSpaces(
  item: { spaces: number | null },
  { materialId, organized }: { materialId?: string; organized?: boolean },
) {
  const base = item.spaces;
  if (!Number.isFinite(base)) {
    return base;
  }
  const reduction = materialEffects[materialId!]?.any?.spaceReduction || 0;
  const reduced = reduction ? Math.max(1, base! - reduction) : base;

  return organized && reduced === 0.5 ? 0.25 : reduced;
}

type EquipmentLoadInput = {
  attributes?: AttributeModifiers;
  equipment?: Partial<DraftEquipment>;
  generalPowerIds?: string[];
  classIds?: string[];
  hasDeity?: boolean;
  deityId?: string | null;
  loadAttribute?: AttributeId;
  extraWornItems?: number;
  extraCapacity?: number;
  proficiencies?: Proficiencies | null;
  arcaneCircle?: number;
};

export type EquipmentLoad = ReturnType<typeof calculateEquipmentLoad>;

export function calculateEquipmentLoad({
  attributes = {},
  equipment = {},
  generalPowerIds = [],
  classIds = [],
  hasDeity = false,
  deityId = null,
  loadAttribute = "strength",
  extraWornItems = 0,
  extraCapacity = 0,
  proficiencies = null,
  arcaneCircle = 0,
}: EquipmentLoadInput = {}) {
  const { issues, report, getErrors } = createIssues();
  const armor = armors.find(
    ({ id, category }) => category !== "shield" && id === equipment.armorId,
  );
  const shield = armors.find(
    ({ id, category }) => category === "shield" && id === equipment.shieldId,
  );
  if (equipment.armorId && !armor) {
    report("armor", "A armadura selecionada não existe no catálogo.");
  }
  if (equipment.shieldId && !shield) {
    report("shield", "O escudo selecionado não existe no catálogo.");
  }

  for (const [piece, materialId] of [
    [armor, equipment.armorMaterialId],
    [shield, equipment.shieldMaterialId],
  ] as const) {
    if (piece && materialId) {
      report(
        piece === shield ? "shield" : "armor",
        ...validateItemImprovements({
          itemCategory: piece.category === "shield" ? "shield" : "armor",
          itemId: piece.id,
          armorCategory: piece.category,
          improvementIds: ["special-material"],
          materialId,
        }).errors,
      );
    }
  }

  const inventoryItems = Array.isArray(equipment.items) ? equipment.items : [];
  // A armadura e o escudo equipados contam espaços por conta própria, a menos
  // que também estejam na lista de itens (que então os conta uma única vez).
  const listedArmorIds = new Set(
    inventoryItems.filter(({ type }) => type === "armor").map(({ id }) => id),
  );
  const organized = generalPowerIds.includes("inventario-organizado");
  const materialOf = (entry: EquipmentEntry) => {
    if (entry.type === "armor" && entry.id === armor?.id) {
      return equipment.armorMaterialId;
    }
    if (entry.type === "armor" && entry.id === shield?.id) {
      return equipment.shieldMaterialId;
    }
    return entry.materialId;
  };
  const coins = Number.isFinite(equipment.coins)
    ? Math.max(0, equipment.coins!)
    : 0;
  let carriedSpaces =
    (armor && !listedArmorIds.has(armor.id)
      ? getItemSpaces(armor, { materialId: equipment.armorMaterialId }) || 0
      : 0) +
    (shield && !listedArmorIds.has(shield.id)
      ? getItemSpaces(shield, { materialId: equipment.shieldMaterialId }) || 0
      : 0) +
    Math.floor(coins / COINS_PER_SPACE);
  for (const entry of inventoryItems) {
    if (!Number.isInteger(entry?.quantity) || entry.quantity < 1) {
      report(
        "inventory",
        "O inventário contém um item ou quantidade inválida.",
      );
      continue;
    }

    if (entry.type === "custom") {
      if (typeof entry.name !== "string" || !entry.name.trim()) {
        report("inventory", "Itens personalizados precisam ter um nome.");
        continue;
      }
      if (entry.spaces !== null && entry.spaces !== undefined) {
        if (!Number.isFinite(entry.spaces) || entry.spaces < 0) {
          report(
            "inventory",
            `O item personalizado "${entry.name}" possui espaços de carga inválidos.`,
          );
          continue;
        }
        carriedSpaces += entry.spaces * entry.quantity;
      }
      continue;
    }

    const item = equipmentCatalogs[entry?.type]?.find(
      ({ id }) => id === entry.id,
    );
    if (!item) {
      report(
        "inventory",
        "O inventário contém um item ou quantidade inválida.",
      );
      continue;
    }
    if (!Number.isFinite(item.spaces)) {
      continue;
    }
    carriedSpaces +=
      getItemSpaces(item, { materialId: materialOf(entry), organized })! *
      entry.quantity;
  }

  const effects = calculateEquipmentEffects({
    equipment,
    armor,
    shield,
    classIds,
    hasDeity,
    deityId,
    extraWornItems,
    generalPowerIds,
    arcaneCircle,
  });
  const strength =
    (attributes[loadAttribute] || 0) +
    (effects.attributeBonuses[loadAttribute] || 0);
  const capacityBonus =
    (generalPowerIds.includes("costas-largas") ? 5 : 0) +
    (organized ? Math.max(0, attributes.intelligence || 0) : 0) +
    extraCapacity +
    effects.capacityBonus;
  const carryingCapacity =
    10 + (strength >= 0 ? strength * 2 : strength) + capacityBonus;
  const maximumCapacity = carryingCapacity * 2;
  const overloaded = carriedSpaces > carryingCapacity;
  const cannotCarry = carriedSpaces > maximumCapacity;
  if (cannotCarry) {
    report(
      "load",
      `A carga de ${carriedSpaces} espaços ultrapassa o máximo de ${maximumCapacity} espaços que o personagem pode carregar.`,
    );
  }
  issues.push(...effects.issues);
  // Mitral reduz a penalidade de cada peça (que nunca passa de zero).
  const reducedPenalty = (piece: Armor | undefined, materialId?: string) =>
    Math.min(
      0,
      (piece?.armorPenalty || 0) +
        (materialEffects[materialId!]?.[
          piece?.category === "shield"
            ? "shield"
            : piece?.category === "heavy"
              ? "heavy"
              : "light"
        ]?.armorPenaltyReduction || 0),
    );
  // Sem proficiência, a penalidade da peça passa a valer também para as outras
  // perícias de Força e Destreza (`nonProficientArmorPenalty`).
  const useWarnings = [...effects.warnings];
  let nonProficientArmorPenalty = 0;
  for (const [piece, materialId] of [
    [armor, equipment.armorMaterialId],
    [shield, equipment.shieldMaterialId],
  ] as const) {
    if (piece && !isArmorProficient(piece, proficiencies)) {
      nonProficientArmorPenalty += reducedPenalty(piece, materialId);
      useWarnings.push(
        `Sem proficiência com ${piece.name}: a penalidade de armadura vale para todas as perícias de Força e Destreza.`,
      );
    }
  }
  const unproficientWeaponIds: string[] = [];
  for (const entry of inventoryItems) {
    const weapon =
      entry?.type === "weapon"
        ? weapons.find(({ id }) => id === entry.id)
        : null;
    if (weapon && !isWeaponProficient(weapon, proficiencies)) {
      unproficientWeaponIds.push(weapon.id);
      useWarnings.push(
        `Sem proficiência com ${weapon.name}: ${WEAPON_PROFICIENCY_PENALTY} nos testes de ataque.`,
      );
    }
  }
  const armorPenalty =
    reducedPenalty(armor, equipment.armorMaterialId) +
    reducedPenalty(shield, equipment.shieldMaterialId) +
    effects.armorPenalty +
    (overloaded ? -5 : 0);
  // Acrobático e Sombrio (e o Manto da Noite) ignoram a penalidade de armadura
  // da própria peça na perícia indicada: devolve-se o valor como bônus.
  const skillPenalties = { ...effects.skillPenalties };
  const ignoreSources = [
    [armor, equipment.armorMaterialId, equipment.armorEnchantmentIds],
    [shield, equipment.shieldMaterialId, equipment.shieldEnchantmentIds],
  ] as const;
  for (const [piece, materialId, enchantmentIds] of ignoreSources) {
    if (!piece) {
      continue;
    }
    const ignored = new Set(piece.ignoreArmorPenalty || []);
    for (const id of Array.isArray(enchantmentIds) ? enchantmentIds : []) {
      for (const skillId of getEnchantment(id)?.effects?.ignoreArmorPenalty ||
        []) {
        ignored.add(skillId);
      }
    }
    const penalty = reducedPenalty(piece, materialId);
    for (const skillId of ignored) {
      skillPenalties[skillId] = (skillPenalties[skillId] || 0) - penalty;
    }
  }
  const { savingThrowBonuses: itemSavingThrowBonuses, skillBonuses } = effects;
  const itemSkillBonuses = Object.fromEntries(
    Object.entries(skillBonuses).filter(
      ([skillId]) => !(skillId in itemSavingThrowBonuses),
    ),
  );
  const equipmentSavingThrowBonuses = Object.fromEntries(
    ["fortitude", "reflexes", "will"].map((id) => [
      id,
      (armor?.savingThrowBonuses?.[id] || 0) + itemSavingThrowBonuses[id]!,
    ]),
  );

  return {
    armorId: armor?.id || null,
    shieldId: shield?.id || null,
    // Os braceletes mágicos ocupam o lugar do bônus da armadura (não se
    // acumulam com ela); os encantos Defensor/Guardião somam ao bônus da peça.
    armorDefense: Math.max(
      armor ? (armor.defenseBonus || 0) + effects.armorEnchantDefense : 0,
      effects.braceletDefense,
    ),
    // Bônus de resistência da armadura e dos itens em uso.
    armorSavingThrowBonuses: equipmentSavingThrowBonuses,
    itemSkillBonuses,
    skillPenalties,
    equipmentManaBonus: effects.manaBonus + effects.flatMana,
    itemHitPoints: effects.hitPoints,
    itemAttributeBonuses: effects.attributeBonuses,
    itemDefenseBonus: effects.defenseBonus,
    combatEffects: effects.combat,
    maxDexterityInHeavyArmor: effects.combat.maxDexterityInDefense,
    useWarnings,
    nonProficientArmorPenalty,
    unproficientWeaponIds,
    useNotes: effects.notes,
    wornItemCount: effects.wornCount,
    wornItemLimit: effects.wornLimit,
    heldHands: effects.handsUsed,
    shieldDefense: shield
      ? (shield.defenseBonus || 0) + effects.shieldEnchantDefense
      : 0,
    wearingArmor: Boolean(armor),
    wearingHeavyArmor: armor?.category === "heavy",
    armorIgnoresMovementPenalty: Boolean(armor?.ignoresMovementPenalty),
    armorPenalty,
    overloaded,
    carriedSpaces,
    carryingCapacity,
    maximumCapacity,
    cannotCarry,
    movementPenalty:
      (armor?.category === "heavy" ? 3 : 0) + (overloaded ? 3 : 0),
    issues,
    errors: getErrors(),
  };
}
