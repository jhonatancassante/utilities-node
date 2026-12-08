import { ammunition } from "./data/ammunition.js";
import { armors } from "./data/armors.js";
import {
  itemImprovements,
  superiorItemDifficultyIncreases,
  superiorItemPriceIncreases,
} from "./data/item-improvements.js";
import { equipmentItems } from "./data/items.js";
import { specialMaterials } from "./data/special-materials.js";
import { weapons } from "./data/weapons.js";

const improvementById = Object.fromEntries(
  itemImprovements.map((improvement) => [improvement.id, improvement]),
);
const materialById = Object.fromEntries(
  specialMaterials.map((material) => [material.id, material]),
);

function getMaterialPriceKey(itemCategory, armorCategory) {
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

export function getSuperiorItemPriceIncrease(improvementCount) {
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
    : superiorItemPriceIncreases[improvementCount];
}

export function validateItemImprovements({
  itemCategory,
  itemId,
  armorCategory,
  itemModifiesSkill = false,
  improvementIds = [],
  materialId,
}) {
  const errors = [];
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
          `${improvement.name} exige a melhoria ${improvementById[requirement].name}.`,
        );
      }
    }

    for (const incompatible of improvement.incompatible || []) {
      if (selected.has(incompatible)) {
        errors.push(
          `${improvement.name} não pode ser combinada com ${improvementById[incompatible].name}.`,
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
      !material.compatibleWeaponIds.includes(itemId)
    ) {
      errors.push(`${material.name} não é compatível com esta arma.`);
    }

    if (
      material.compatibleShieldIds &&
      itemCategory === "shield" &&
      !material.compatibleShieldIds.includes(itemId)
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

export function calculateSuperiorItemPrice({
  basePrice,
  improvementCount,
  itemCategory,
  armorCategory,
  materialId,
}) {
  if (!Number.isFinite(basePrice) || basePrice < 0) {
    throw new Error("O preço-base do item deve ser um número não negativo.");
  }

  const improvementIncrease = getSuperiorItemPriceIncrease(improvementCount);
  const material = materialId ? materialById[materialId] : null;

  if (materialId && !material) {
    throw new Error(`Material especial não encontrado: ${materialId}.`);
  }

  const priceKey = getMaterialPriceKey(itemCategory, armorCategory);
  const materialIncrease = material ? material.additionalPrice[priceKey] : 0;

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
}) {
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

export function getEquipmentCatalogItem(itemId) {
  return (
    weapons.find((item) => item.id === itemId) ||
    armors.find((item) => item.id === itemId) ||
    null
  );
}

const equipmentCatalogs = {
  weapon: weapons,
  armor: armors,
  item: equipmentItems,
  ammunition,
};

export function calculateEquipmentLoad({
  attributes = {},
  equipment = {},
} = {}) {
  const errors = [];
  const armor = armors.find(
    ({ id, category }) => category !== "shield" && id === equipment.armorId,
  );
  const shield = armors.find(
    ({ id, category }) => category === "shield" && id === equipment.shieldId,
  );
  if (equipment.armorId && !armor) {
    errors.push("A armadura selecionada não existe no catálogo.");
  }
  if (equipment.shieldId && !shield) {
    errors.push("O escudo selecionado não existe no catálogo.");
  }

  const inventoryItems = Array.isArray(equipment.items) ? equipment.items : [];
  // A armadura e o escudo equipados contam espaços por conta própria, a menos
  // que também estejam na lista de itens (que então os conta uma única vez).
  const listedArmorIds = new Set(
    inventoryItems.filter(({ type }) => type === "armor").map(({ id }) => id),
  );
  let carriedSpaces =
    (armor && !listedArmorIds.has(armor.id) ? armor.spaces || 0 : 0) +
    (shield && !listedArmorIds.has(shield.id) ? shield.spaces || 0 : 0);
  for (const entry of inventoryItems) {
    if (!Number.isInteger(entry?.quantity) || entry.quantity < 1) {
      errors.push("O inventário contém um item ou quantidade inválida.");
      continue;
    }

    if (entry.type === "custom") {
      if (typeof entry.name !== "string" || !entry.name.trim()) {
        errors.push("Itens personalizados precisam ter um nome.");
        continue;
      }
      if (entry.spaces !== null && entry.spaces !== undefined) {
        if (!Number.isFinite(entry.spaces) || entry.spaces < 0) {
          errors.push(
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
      errors.push("O inventário contém um item ou quantidade inválida.");
      continue;
    }
    if (!Number.isFinite(item.spaces)) {
      continue;
    }
    carriedSpaces += item.spaces * entry.quantity;
  }

  const strength = attributes.strength || 0;
  const carryingCapacity = 10 + (strength >= 0 ? strength * 2 : strength);
  const maximumCapacity = carryingCapacity * 2;
  const overloaded = carriedSpaces > carryingCapacity;
  const cannotCarry = carriedSpaces > maximumCapacity;
  if (cannotCarry) {
    errors.push(
      `A carga de ${carriedSpaces} espaços ultrapassa o máximo de ${maximumCapacity} espaços que o personagem pode carregar.`,
    );
  }
  const armorPenalty =
    (armor?.armorPenalty || 0) +
    (shield?.armorPenalty || 0) +
    (overloaded ? -5 : 0);

  return {
    armorId: armor?.id || null,
    shieldId: shield?.id || null,
    armorDefense: armor?.defenseBonus || 0,
    armorSavingThrowBonuses: armor?.savingThrowBonuses || {},
    shieldDefense: shield?.defenseBonus || 0,
    wearingArmor: Boolean(armor),
    wearingHeavyArmor: armor?.category === "heavy",
    armorPenalty,
    overloaded,
    carriedSpaces,
    carryingCapacity,
    maximumCapacity,
    cannotCarry,
    movementPenalty:
      (armor?.category === "heavy" ? 3 : 0) + (overloaded ? 3 : 0),
    errors,
  };
}
