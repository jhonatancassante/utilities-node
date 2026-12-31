import type { DraftEquipment, EquipmentEntry } from "./creation-draft.ts";
import type { EquipmentLoad } from "./equipment.ts";
import {
  armors,
  type Armor,
} from "@/features/character-sheet/lib/rules/data/armors.ts";
import {
  equipmentItems,
  type EquipmentItem,
} from "@/features/character-sheet/lib/rules/data/items.ts";
import { materialEffects } from "@/features/character-sheet/lib/rules/data/material-effects.ts";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.ts";
import { weapons } from "@/features/character-sheet/lib/rules/data/weapons.ts";
import {
  collectEnchantmentEffects,
  getEnchantableKind,
  validateEnchantments,
} from "./enchantments.ts";
import { createIssues } from "./issues.ts";

// O que o motor lê de uma arma, armadura ou item geral: cada catálogo tem só
// parte destes campos.
type CatalogEntry = {
  id: string;
  name: string;
  category?: string;
  magic?: boolean;
  specific?: boolean;
  damageReductionByType?: Record<string, number>;
} & Partial<Omit<EquipmentItem, "id" | "name" | "category">>;

type SummedCombatKey =
  | "damageReduction"
  | "ignoreExtraDamageChance"
  | "attackFailureChance"
  | "armorPenaltyReduction"
  | "magicResistance";

export type CombatEffects = Record<SummedCombatKey, number> & {
  damageReductionByType: Record<string, number>;
  maxDexterityInDefense: number | null;
};

export const WORN_ITEM_LIMIT = 4;
export const HELD_ITEM_LIMIT = 2;
// 1.000 moedas ocupam 1 espaço (p. 141).
export const COINS_PER_SPACE = 1000;

const listFormat = new Intl.ListFormat("pt-BR");
const SAVING_THROW_IDS = ["fortitude", "reflexes", "will"];
// Tabela 3-2 (p. 143): o dano um passo acima e um passo abaixo.
const NEXT_DAMAGE: Readonly<Record<string, string>> = {
  "1": "1d2",
  "1d2": "1d3",
  "1d3": "1d4",
  "1d4": "1d6",
  "1d6": "1d8",
  "1d8": "1d10",
  "2d4": "1d10",
  "1d10": "1d12",
  "1d12": "3d6",
  "2d6": "3d6",
  "3d4": "3d6",
  "3d6": "4d6",
  "4d6": "4d8",
  "2d8": "3d8",
  "3d8": "4d8",
  "4d8": "4d10",
  "2d10": "3d10",
  "3d10": "4d10",
  "4d10": "4d12",
  "4d12": "4d12",
};
const PREVIOUS_DAMAGE: Readonly<Record<string, string>> = {
  "1": "1",
  "1d2": "1",
  "1d3": "1d2",
  "1d4": "1d3",
  "1d6": "1d4",
  "1d8": "1d6",
  "2d4": "1d6",
  "1d10": "1d8",
  "1d12": "1d10",
  "2d6": "1d10",
  "3d4": "1d10",
  "2d8": "2d6",
  "2d10": "2d8",
  "3d6": "1d12",
  "4d6": "3d6",
};

// Aumenta (ou, com passos negativos, reduz) o dano. Devolve null quando a
// tabela não traz o valor.
export function shiftDamageStep(damage: string, steps: number) {
  const table = steps < 0 ? PREVIOUS_DAMAGE : NEXT_DAMAGE;
  let result: string | undefined = damage;

  for (let step = 0; step < Math.abs(steps) && result; step += 1) {
    result = table[result];
  }

  return result && result in NEXT_DAMAGE ? result : null;
}

// Item de catálogo de uma entrada do inventário (arma, item geral ou outro).
function getCatalogEntry(entry?: EquipmentEntry | null): CatalogEntry | null {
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
export function getItemUseSlot(
  entry: EquipmentEntry,
): { slot: "worn" | "held"; hands: number } | null {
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
  // Itens gerais encantados só rendem benefício quando vestidos (vestuário)
  // ou empunhados (ferramentas e esotéricos).
  if (entry.type === "item" && entry.enchantmentIds?.length) {
    return item.category === "clothing"
      ? { slot: "worn", hands: 1 }
      : { slot: "held", hands: item.hands || 1 };
  }

  return null;
}

function addTo(target: Record<string, number>, key: string, amount: number) {
  target[key] = (target[key] || 0) + amount;
}

// Bônus de itens mágicos diferentes na mesma estatística não se acumulam
// (p. 226): vale o maior. Penalidades continuam somando.
function keepMax<Key extends string>(
  target: { [K in NoInfer<Key>]?: number },
  key: Key,
  amount: number,
) {
  target[key] = Math.max(target[key] || 0, amount);
}

function isMagicPiece(item?: { magic?: boolean; category?: string } | null) {
  return Boolean(item?.magic || item?.category?.startsWith("magic-"));
}

// Soma os efeitos do material de uma peça. `kind` é light, heavy ou shield.
function collectMaterialEffects(
  materialId: string,
  kind: "light" | "heavy" | "shield",
  totals: CombatEffects,
) {
  const effects = materialEffects[materialId];

  if (!effects) {
    return;
  }

  for (const [key, value] of Object.entries(effects[kind] || {})) {
    if (key === "damageReductionByType") {
      for (const [type, amount] of Object.entries(
        value as Record<string, number>,
      )) {
        totals.damageReductionByType[type] =
          (totals.damageReductionByType[type] || 0) + amount;
      }
    } else if (key === "maxDexterityInDefense") {
      totals.maxDexterityInDefense = value as number;
    } else {
      totals[key as SummedCombatKey] =
        (totals[key as SummedCombatKey] || 0) + (value as number);
    }
  }
}

type EquipmentEffectsInput = {
  equipment?: Partial<DraftEquipment>;
  armor?: Armor | null;
  shield?: Armor | null;
  classIds?: string[];
  hasDeity?: boolean;
  deityId?: string | null;
  generalPowerIds?: string[];
  extraWornItems?: number;
  arcaneCircle?: number;
};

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
  arcaneCircle = 0,
}: EquipmentEffectsInput = {}) {
  const items = Array.isArray(equipment.items) ? equipment.items : [];
  const { issues, report, getErrors } = createIssues();
  const warnings: string[] = [];
  const notes: string[] = [];
  const skillBonuses: Record<string, number> = {};
  const skillPenalties: Record<string, number> = {};
  const combat: CombatEffects = {
    damageReduction: 0,
    damageReductionByType: {},
    ignoreExtraDamageChance: 0,
    attackFailureChance: 0,
    armorPenaltyReduction: 0,
    magicResistance: 0,
    maxDexterityInDefense: null,
  };
  const attributeBonuses: Record<string, number> = {};
  // Defesa de itens (anéis, colares, armas defensoras): vale o maior; os
  // braceletes ocupam o lugar da armadura (cumulativos com outros itens, mas
  // não com a armadura).
  const itemDefenseValues: number[] = [];
  const magicSkillBonuses: Record<string, number> = {};
  const magicAttributeBonuses: Record<string, number> = {};
  let braceletDefense = 0;
  let hitPoints = 0;
  let flatMana = 0;
  let capacityBonus = 0;
  // Bônus de encantos não se acumulam entre si: ficam em um balde à parte e
  // entram na soma final pelo maior valor de cada estatística.
  const enchantSkillBonuses: Record<string, number> = {};
  const enchantCombat = {
    magicResistance: 0,
    damageReduction: 0,
    ignoreExtraDamageChance: 0,
    damageReductionByType: {} as Record<string, number>,
  };
  let armorEnchantDefense = 0;
  let shieldEnchantDefense = 0;
  let armorPenalty = 0;
  let manaBonus = 0;
  let wornCount = 0;
  // O que ocupa as mãos, para o aviso dizer quais itens passaram do limite.
  const held: { name: string; hands: number }[] = [];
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
      if (isMagicPiece(piece) && amount > 0) {
        keepMax(magicSkillBonuses, skillId, amount);
      } else {
        addTo(skillBonuses, skillId, amount);
      }
    }
    for (const [attributeId, amount] of Object.entries(
      piece?.attributeBonuses || {},
    )) {
      keepMax(magicAttributeBonuses, attributeId, amount);
    }
    for (const [type, amount] of Object.entries(
      piece?.damageReductionByType || {},
    )) {
      keepMax(combat.damageReductionByType, type, amount);
    }
    if (
      Number.isFinite(piece?.maxDexterityInDefense) ||
      piece?.maxDexterityInDefense === Infinity
    ) {
      combat.maxDexterityInDefense = piece!.maxDexterityInDefense!;
    }
    combat.damageReduction += piece?.damageReduction || 0;
    combat.magicResistance += piece?.magicResistance || 0;
  }

  function addEnchantEffects(ids: string[], kind: string | null) {
    const effects = collectEnchantmentEffects(ids, kind);

    for (const [skillId, amount] of Object.entries(effects.skillBonuses)) {
      keepMax(enchantSkillBonuses, skillId, amount);
    }
    for (const [type, amount] of Object.entries(
      effects.damageReductionByType,
    )) {
      keepMax(enchantCombat.damageReductionByType, type, amount);
    }
    keepMax(enchantCombat, "magicResistance", effects.magicResistance);
    keepMax(enchantCombat, "damageReduction", effects.damageReduction);
    keepMax(
      enchantCombat,
      "ignoreExtraDamageChance",
      effects.ignoreExtraDamageChance,
    );

    return effects;
  }

  // Encantos da armadura e do escudo equipados.
  for (const [piece, ids, kind] of [
    [armor, equipment.armorEnchantmentIds, "armor"],
    [shield, equipment.shieldEnchantmentIds, "shield"],
  ] as const) {
    if (!piece || !ids?.length) {
      continue;
    }
    report(
      "enchantments",
      ...validateEnchantments({
        ids,
        kind: getEnchantableKind("armor", piece),
        specific: piece.magic || piece.specific,
        label: piece.name,
      }),
    );
    const effects = addEnchantEffects(ids, kind);

    if (kind === "armor") {
      armorEnchantDefense += effects.defenseBonus;
    } else {
      shieldEnchantDefense += effects.defenseBonus;
    }
  }

  // Efeitos de itens litúrgicos que só valem para devotos do deus do item.
  function applyDevoteeEffects(item: CatalogEntry) {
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
    if (effects.defenseBonus) {
      itemDefenseValues.push(effects.defenseBonus);
    }
    combat.damageReduction += effects.damageReduction || 0;
  }

  function applyItemBenefits(item: CatalogEntry) {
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
      if (isMagicPiece(item) && amount > 0) {
        keepMax(magicSkillBonuses, skillId, amount);
      } else {
        addTo(skillBonuses, skillId, amount);
      }
    }
    for (const [attributeId, amount] of Object.entries(
      item.attributeBonuses || {},
    )) {
      if (isMagicPiece(item)) {
        keepMax(magicAttributeBonuses, attributeId, amount);
      } else {
        addTo(attributeBonuses, attributeId, amount);
      }
    }
    for (const [type, amount] of Object.entries(
      item.damageReductionByType || {},
    )) {
      keepMax(combat.damageReductionByType, type, amount);
    }
    if (item.defenseBonus) {
      if (item.defenseGroup === "bracelets") {
        braceletDefense = Math.max(braceletDefense, item.defenseBonus);
      } else {
        itemDefenseValues.push(item.defenseBonus);
      }
    }
    if (item.arcaneRobe && arcaneCircle > 0) {
      const robeDefense = 5 + arcaneCircle;

      itemDefenseValues.push(robeDefense);
      for (const id of SAVING_THROW_IDS) {
        keepMax(magicSkillBonuses, id, Math.floor(robeDefense / 2));
      }
    }
    hitPoints = Math.max(hitPoints, item.hitPoints || 0);
    flatMana = Math.max(flatMana, item.mana || 0);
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

  // Encantos de armas e itens gerais: valem enquanto o item está em uso.
  function applyEntryEnchantments(entry: EquipmentEntry) {
    if (!entry?.enchantmentIds?.length) {
      return;
    }
    const kind = getEnchantableKind(entry.type, getCatalogEntry(entry));
    const effects = addEnchantEffects(entry.enchantmentIds, kind);

    if (effects.defenseBonus) {
      itemDefenseValues.push(effects.defenseBonus);
    }
  }

  for (const entry of items) {
    if (entry?.enchantmentIds?.length) {
      const catalog = getCatalogEntry(entry);

      report(
        // Sem tipo encantável, a linha não mostra o seletor com o próprio erro.
        getEnchantableKind(entry.type, catalog) ? "enchantments" : "inventory",
        ...validateEnchantments({
          ids: entry.enchantmentIds,
          kind: getEnchantableKind(entry.type, catalog),
          specific: catalog?.magic || catalog?.specific,
          label: catalog?.name || "O item",
        }),
      );
    }
    if (entry?.type === "item") {
      capacityBonus += getCatalogEntry(entry)?.capacityBonus || 0;
    }
    const slot = entry?.inUse ? getItemUseSlot(entry) : null;

    if (!slot) {
      // Itens que dão benefício só por estarem em posse do devoto.
      const carried = entry?.type === "item" ? getCatalogEntry(entry) : null;

      if (carried?.benefitWhenCarried && !entry?.inUse) {
        applyDevoteeEffects(carried);
      }
      continue;
    }

    // Só item de catálogo tem `slot`.
    const item = getCatalogEntry(entry)!;

    if (slot.slot === "held") {
      held.push({
        name: entry.displayName || item.name,
        hands: slot.hands,
      });
      applyItemBenefits(item);
      applyEntryEnchantments(entry);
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
    applyEntryEnchantments(entry);
  }

  if (shield) {
    held.push({ name: shield.name, hands: shield.shieldHands || 1 });
  }

  const handsUsed = held.reduce((total, { hands }) => total + hands, 0);

  if (handsUsed > HELD_ITEM_LIMIT) {
    const names = held.map(
      ({ name, hands }) => `${name} (${hands} ${hands > 1 ? "mãos" : "mão"})`,
    );

    report(
      "hands",
      `${listFormat.format(names)} ocupam ${handsUsed} mãos; o limite é ${HELD_ITEM_LIMIT}. Guarde um deles para continuar.`,
    );
  }

  // Materiais de armadura e escudo equipados.
  const pieces = [
    armor && {
      kind: armor.category === "heavy" ? "heavy" : "light",
      materialId: equipment.armorMaterialId,
    },
    shield && { kind: "shield", materialId: equipment.shieldMaterialId },
  ].filter(Boolean) as {
    kind: "light" | "heavy" | "shield";
    materialId?: string;
  }[];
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

  // Bônus de itens mágicos (maior de cada estatística) e de encantos (idem)
  // entram por cima dos demais.
  for (const [skillId, amount] of Object.entries(magicSkillBonuses)) {
    addTo(skillBonuses, skillId, amount);
  }
  for (const [attributeId, amount] of Object.entries(magicAttributeBonuses)) {
    addTo(attributeBonuses, attributeId, amount);
  }
  for (const [skillId, amount] of Object.entries(enchantSkillBonuses)) {
    addTo(skillBonuses, skillId, amount);
  }
  for (const [type, amount] of Object.entries(
    enchantCombat.damageReductionByType,
  )) {
    keepMax(combat.damageReductionByType, type, amount);
  }
  combat.magicResistance += enchantCombat.magicResistance;
  combat.damageReduction += enchantCombat.damageReduction;
  combat.ignoreExtraDamageChance = Math.min(
    100,
    combat.ignoreExtraDamageChance + enchantCombat.ignoreExtraDamageChance,
  );

  return {
    issues,
    errors: getErrors(),
    warnings,
    notes,
    skillBonuses,
    skillPenalties,
    armorPenalty,
    manaBonus,
    attributeBonuses,
    defenseBonus: itemDefenseValues.length ? Math.max(...itemDefenseValues) : 0,
    armorEnchantDefense,
    shieldEnchantDefense,
    braceletDefense,
    hitPoints,
    flatMana,
    capacityBonus,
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

const damageTypeLabels: Record<string, string> = {
  fire: "fogo",
  cold: "frio",
  acid: "ácido",
  electricity: "eletricidade",
  darkness: "trevas",
  cutting: "corte",
};

// Linhas de texto sobre o equipamento em uso, mostradas na seção de carga:
// limites de uso, efeitos de materiais, ataque com escudo e funda.
export function describeEquipmentUse({
  load,
  equipment = {},
  proficiencies = [],
}: {
  load?: Partial<EquipmentLoad> | null;
  equipment?: Partial<DraftEquipment>;
  proficiencies?: string[];
} = {}) {
  const lines: string[] = [];
  if (!load) {
    return lines;
  }
  const combat: Partial<CombatEffects> = load.combatEffects || {};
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
      combat.maxDexterityInDefense === Infinity
        ? "Armadura que permite aplicar toda a sua Destreza na Defesa."
        : `Armadura pesada de mitral: aplica até ${combat.maxDexterityInDefense} pontos de Destreza na Defesa.`,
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
    // A funda é do Livro Base e tem dano.
    const sling = weapons.find(({ id }) => id === "sling")!;
    const hasStones = items.some(
      ({ type, id }) => type === "ammunition" && id === "stones",
    );
    lines.push(
      hasStones
        ? `Funda com pedras: dano ${sling.damage}.`
        : `Funda sem pedras adequadas: dano ${shiftDamageStep(sling.damage!, -sling.improperAmmunitionDamageSteps!)} (um passo abaixo de ${sling.damage}).`,
    );
  }

  return lines;
}
