import { armors } from "./data/armors.js";
import { equipmentItems } from "./data/items.js";
import { materialEffects } from "./data/material-effects.js";
import { skills } from "./data/skills.js";
import { weapons } from "./data/weapons.js";

export const WORN_ITEM_LIMIT = 4;
export const HELD_ITEM_LIMIT = 2;
// 1.000 moedas ocupam 1 espaço (p. 141).
export const COINS_PER_SPACE = 1000;

const SAVING_THROW_IDS = ["fortitude", "reflexes", "will"];
const damageSteps = ["1", "1d2", "1d3", "1d4", "1d6", "1d8", "1d10", "1d12"];

// Reduz o dado de dano em um passo (ex.: 1d4 → 1d3). Devolve null quando o
// valor não está na escada simples de dados.
export function reduceDamageStep(damage, steps = 1) {
  const index = damageSteps.indexOf(damage);

  return index < 0 ? null : damageSteps[Math.max(0, index - steps)];
}

// Item de catálogo de uma entrada do inventário (arma, item geral ou outro).
function getCatalogEntry(entry) {
  if (entry?.type === "weapon") {
    return weapons.find(({ id }) => id === entry.id) || null;
  }
  if (entry?.type === "item") {
    return equipmentItems.find(({ id }) => id === entry.id) || null;
  }
  if (entry?.type === "armor") {
    return armors.find(({ id }) => id === entry.id) || null;
  }

  return null;
}

// Como o item ocupa o corpo: vestido, empunhado (com a quantidade de mãos) ou
// nenhum dos dois (itens sem benefício mecânico não entram nos limites).
export function getItemUseSlot(entry) {
  const item = getCatalogEntry(entry);

  if (!item) {
    return null;
  }
  if (entry.type === "weapon") {
    return { slot: "held", hands: item.hands || 1 };
  }
  if (entry.type === "item" && item.slot) {
    return { slot: item.slot, hands: item.hands || 1 };
  }

  return null;
}

// Material aplicável a uma entrada: armas e esotéricos guardam o material na
// própria entrada.
export function getEntryMaterialId(entry) {
  return entry?.materialId || null;
}

function addTo(target, key, amount) {
  target[key] = (target[key] || 0) + amount;
}

// Soma os efeitos do material de uma peça. `kind` é light, heavy ou shield.
function collectMaterialEffects(materialId, kind, totals) {
  const effects = materialEffects[materialId];

  if (!effects) {
    return;
  }

  for (const [key, value] of Object.entries(effects[kind] || {})) {
    if (key === "damageReductionByType") {
      for (const [type, amount] of Object.entries(value)) {
        totals.damageReductionByType[type] =
          (totals.damageReductionByType[type] || 0) + amount;
      }
    } else if (key === "maxDexterityInDefense") {
      totals.maxDexterityInDefense = value;
    } else {
      totals[key] = (totals[key] || 0) + value;
    }
  }
}

// Calcula o que o equipamento em uso concede ou limita: bônus de perícia,
// penalidades, PM, efeitos de combate dos materiais e avisos de uso.
export function calculateEquipmentEffects({
  equipment = {},
  armor = null,
  shield = null,
  classIds = [],
  hasDeity = false,
  deityId = null,
  generalPowerIds = [],
  extraWornItems = 0,
} = {}) {
  const items = Array.isArray(equipment.items) ? equipment.items : [];
  const errors = [];
  const warnings = [];
  const notes = [];
  const skillBonuses = {};
  const skillPenalties = {};
  const combat = {
    damageReduction: 0,
    damageReductionByType: {},
    ignoreExtraDamageChance: 0,
    attackFailureChance: 0,
    armorPenaltyReduction: 0,
    magicResistance: 0,
    maxDexterityInDefense: null,
  };
  const attributeBonuses = {};
  let defenseBonus = 0;
  let armorPenalty = 0;
  let manaBonus = 0;
  let wornCount = 0;
  let handsUsed = shield ? shield.shieldHands || 1 : 0;
  const wornLimit =
    WORN_ITEM_LIMIT +
    (generalPowerIds.includes("costas-largas") ? 1 : 0) +
    extraWornItems;

  if (shield) {
    notes.push(
      shield.shieldHands === 2
        ? `${shield.name} ocupa as duas mãos.`
        : `${shield.name} ocupa uma das mãos.`,
    );
  }

  // Armadura e escudo equipados também podem conceder bônus de perícia.
  for (const piece of [armor, shield]) {
    for (const [skillId, amount] of Object.entries(piece?.skillBonuses || {})) {
      addTo(skillBonuses, skillId, amount);
    }
    combat.damageReduction += piece?.damageReduction || 0;
    combat.magicResistance += piece?.magicResistance || 0;
  }

  // Efeitos de itens litúrgicos que só valem para devotos do deus do item.
  function applyDevoteeEffects(item) {
    const effects = item.devoteeEffects;

    if (!effects || !deityId || item.deityId !== deityId) {
      return;
    }
    for (const [skillId, amount] of Object.entries(
      effects.skillBonuses || {},
    )) {
      addTo(skillBonuses, skillId, amount);
    }
    for (const [attributeId, amount] of Object.entries(
      effects.attributeBonuses || {},
    )) {
      addTo(attributeBonuses, attributeId, amount);
    }
    defenseBonus += effects.defenseBonus || 0;
    combat.damageReduction += effects.damageReduction || 0;
  }

  function applyItemBenefits(item) {
    if (
      item.requiresClassIds &&
      !item.requiresClassIds.some((id) => classIds.includes(id))
    ) {
      return;
    }
    for (const [skillId, amount] of Object.entries(item.skillBonuses || {})) {
      if (item.requiresDeity && !hasDeity) {
        continue;
      }
      addTo(skillBonuses, skillId, amount);
    }
    applyDevoteeEffects(item);
    if (item.armorPenalty) {
      armorPenalty += item.armorPenalty;
    }
    if (
      item.manaBonus &&
      item.manaBonus.classIds.some((id) => classIds.includes(id))
    ) {
      manaBonus += item.manaBonus.amount;
    }
  }

  for (const entry of items) {
    const slot = entry?.inUse ? getItemUseSlot(entry) : null;

    if (!slot) {
      // Itens que dão benefício só por estarem em posse do devoto.
      const carried = entry?.type === "item" ? getCatalogEntry(entry) : null;

      if (carried?.benefitWhenCarried && !entry?.inUse) {
        applyDevoteeEffects(carried);
      }
      continue;
    }

    const item = getCatalogEntry(entry);

    if (slot.slot === "held") {
      handsUsed += slot.hands;
      if (entry.type === "item") {
        applyItemBenefits(item);
      }
      continue;
    }

    wornCount += 1;
    if (wornCount > wornLimit) {
      warnings.push(
        `${item.name} não concede benefício: só é possível receber o benefício de ${wornLimit} itens vestidos.`,
      );
      continue;
    }
    applyItemBenefits(item);
  }

  if (handsUsed > HELD_ITEM_LIMIT) {
    errors.push(
      `Os itens empunhados ocupam ${handsUsed} mãos; o limite é ${HELD_ITEM_LIMIT}.`,
    );
  }

  // Materiais de armadura e escudo equipados.
  const pieces = [
    armor && {
      kind: armor.category === "heavy" ? "heavy" : "light",
      materialId: equipment.armorMaterialId,
    },
    shield && { kind: "shield", materialId: equipment.shieldMaterialId },
  ].filter(Boolean);
  let spaceReduction = 0;

  for (const { kind, materialId } of pieces) {
    if (!materialId) {
      continue;
    }
    collectMaterialEffects(materialId, kind, combat);
    const any = materialEffects[materialId]?.any;
    if (any?.charismaSkillPenalty) {
      for (const [skillId, skill] of Object.entries(skills)) {
        if (skill.attribute === "charisma" && skillId !== "intimidation") {
          addTo(skillPenalties, skillId, -any.charismaSkillPenalty);
        }
      }
    }
    spaceReduction += any?.spaceReduction || 0;
  }

  return {
    errors,
    warnings,
    notes,
    skillBonuses,
    skillPenalties,
    armorPenalty,
    manaBonus,
    attributeBonuses,
    defenseBonus,
    combat,
    spaceReduction,
    wornCount,
    wornLimit,
    handsUsed,
    // Testes de resistência são perícias; ficam separados para somar às
    // resistências derivadas.
    savingThrowBonuses: Object.fromEntries(
      SAVING_THROW_IDS.map((id) => [id, skillBonuses[id] || 0]),
    ),
  };
}

const damageTypeLabels = { fire: "fogo", cold: "frio", acid: "ácido" };

// Linhas de texto sobre o equipamento em uso, mostradas na seção de carga:
// limites de uso, efeitos de materiais, ataque com escudo e funda.
export function describeEquipmentUse({
  load,
  equipment = {},
  proficiencies = [],
} = {}) {
  const lines = [];
  if (!load) {
    return lines;
  }
  const combat = load.combatEffects || {};
  const items = Array.isArray(equipment.items) ? equipment.items : [];

  lines.push(
    `Itens vestidos com benefício: ${load.wornItemCount}/${load.wornItemLimit} · Mãos ocupadas: ${load.heldHands}/${HELD_ITEM_LIMIT}.`,
  );
  lines.push(...(load.useWarnings || []));

  if (combat.damageReduction) {
    lines.push(`Redução de dano ${combat.damageReduction}.`);
  }
  for (const [type, amount] of Object.entries(
    combat.damageReductionByType || {},
  )) {
    lines.push(`Redução de ${damageTypeLabels[type] || type} ${amount}.`);
  }
  if (combat.ignoreExtraDamageChance) {
    lines.push(
      `${combat.ignoreExtraDamageChance}% de chance de ignorar dano extra de acertos críticos e ataques furtivos.`,
    );
  }
  if (combat.attackFailureChance) {
    lines.push(
      `${combat.attackFailureChance}% de chance de falha em ataques contra você.`,
    );
  }
  if (combat.magicResistance) {
    lines.push(`Resistência a magia +${combat.magicResistance}.`);
  }
  if (
    combat.maxDexterityInDefense !== null &&
    combat.maxDexterityInDefense !== undefined
  ) {
    lines.push(
      `Armadura pesada de mitral: aplica até ${combat.maxDexterityInDefense} pontos de Destreza na Defesa.`,
    );
  }

  const shield = armors.find(
    ({ id, category }) => category === "shield" && id === load.shieldId,
  );
  if (shield?.shieldAttack) {
    lines.push(
      proficiencies.includes("martial-weapons")
        ? `Ataque com ${shield.name}: ${shield.shieldAttack.damage} de impacto, crítico ${shield.shieldAttack.critical}; você perde o bônus de Defesa do escudo até o próximo turno.`
        : `${shield.name}: só é possível atacar com o escudo com proficiência em armas marciais.`,
    );
  }

  if (items.some(({ type, id }) => type === "weapon" && id === "sling")) {
    const sling = weapons.find(({ id }) => id === "sling");
    const hasStones = items.some(
      ({ type, id }) => type === "ammunition" && id === "stones",
    );
    lines.push(
      hasStones
        ? `Funda com pedras: dano ${sling.damage}.`
        : `Funda sem pedras adequadas: dano ${reduceDamageStep(sling.damage, sling.improperAmmunitionDamageSteps)} (um passo abaixo de ${sling.damage}).`,
    );
  }

  return lines;
}
