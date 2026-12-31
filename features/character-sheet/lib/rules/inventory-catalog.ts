import type { EquipmentEntry, EquipmentType } from "./creation-draft.ts";
import {
  ammunition,
  type Ammunition,
} from "@/features/character-sheet/lib/rules/data/ammunition.ts";
import {
  armors,
  type Armor,
} from "@/features/character-sheet/lib/rules/data/armors.ts";
import {
  equipmentItems,
  type EquipmentItem,
} from "@/features/character-sheet/lib/rules/data/items.ts";
import {
  weapons,
  type Weapon,
} from "@/features/character-sheet/lib/rules/data/weapons.ts";

export type InventoryOption = (Weapon | EquipmentItem | Armor | Ammunition) & {
  type: EquipmentType;
  categoryLabel: string;
};

export type CatalogMatch =
  | { type: "weapon"; item: Weapon }
  | { type: "item"; item: EquipmentItem }
  | { type: "ammunition"; item: Ammunition };

export const inventoryOptions: InventoryOption[] = [
  ...weapons.map((item) => ({
    ...item,
    type: "weapon" as const,
    categoryLabel: "Arma",
  })),
  ...equipmentItems
    .filter((item) => Number.isFinite(item.spaces))
    .map((item) => ({ ...item, type: "item" as const, categoryLabel: "Item" })),
  ...armors.map((item) => ({
    ...item,
    type: "armor" as const,
    categoryLabel: item.category === "shield" ? "Escudo" : "Armadura",
  })),
  ...ammunition.map((item) => ({
    ...item,
    type: "ammunition" as const,
    categoryLabel: "Munição",
  })),
].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

const RANGE_LABELS: Readonly<Record<string, string>> = Object.freeze({
  short: "curto",
  medium: "médio",
  long: "longo",
  special: "especial",
});

const DAMAGE_TYPE_LABELS: Readonly<Record<string, string>> = Object.freeze({
  slashing: "corte",
  piercing: "perfuração",
  bludgeoning: "impacto",
  "slashing/piercing": "corte/perfuração",
  "bludgeoning/piercing": "impacto/perfuração",
  acid: "ácido",
});

const plural = (count: number, one: string, many: string) =>
  count === 1 ? one : many;

export const spacesLabel = (spaces?: number | null) =>
  Number.isFinite(spaces)
    ? `${String(spaces).replace(".", ",")} ${plural(spaces!, "espaço", "espaços")}`
    : "";

// Preço, espaços e o que importa para comparar: dano e crítico das armas, Defesa e
// penalidade das armaduras. Artefatos e as armas mais simples não têm preço no livro.
export function describeCatalogItem(
  item: Weapon | EquipmentItem | Armor | Ammunition,
) {
  const details = [
    item.price ? `T$ ${item.price.toLocaleString("pt-BR")}` : "Sem preço",
    spacesLabel(item.spaces),
  ];

  if ("proficiency" in item) {
    details.push(
      item.attackBonus ? `Ataque +${item.attackBonus}` : "",
      item.damage ? `Dano ${item.damage}` : "Sem dano",
      item.damageBonus ? `Dano +${item.damageBonus}` : "",
      item.critical ? `Crítico ${item.critical}` : "",
      item.range ? `Alcance ${RANGE_LABELS[item.range] || item.range}` : "",
      DAMAGE_TYPE_LABELS[item.damageType!] ?? "",
    );
  } else if ("defenseBonus" in item) {
    details.push(
      `Defesa +${item.defenseBonus}`,
      `Penalidade de armadura ${item.armorPenalty}`,
    );
  }

  return details.filter(Boolean);
}

// Opção dos campos que escolhem um item.
export function toItemOption(
  item: Weapon | EquipmentItem | Armor | Ammunition,
) {
  const { id, name, source } = item;

  return {
    id,
    name:
      "category" in item && item.category === "heavy"
        ? `${name} (armadura pesada)`
        : name,
    source,
    description: [
      describeCatalogItem(item).join(" · "),
      "effect" in item && item.effect,
    ]
      .filter(Boolean)
      .join(". "),
  };
}

// Armas mágicas específicas não são equipamento inicial. `savedId`: a que uma
// ficha salva já tem continua na lista, porque antes era oferecida.
export function getWeaponOptions(
  label: string,
  savedId?: string,
): readonly Weapon[] {
  const startingWeapons = weapons.filter(
    ({ id, specific }) => !specific || id === savedId,
  );
  const normalized = label.toLocaleLowerCase("pt-BR");
  let proficiency: string | undefined;
  let group: string | undefined;

  // Palavra inteira: "armadura" e "armadilha" não são armas.
  if (!/\barmas?\b/.test(normalized)) {
    return [];
  }
  if (normalized.includes("simples")) {
    proficiency = "simple";
  }
  if (normalized.includes("marcial") && normalized.includes("exótica")) {
    return startingWeapons.filter((weapon) =>
      ["martial", "exotic"].includes(weapon.proficiency),
    );
  }
  if (normalized.includes("simples") && normalized.includes("marcial")) {
    return startingWeapons.filter((weapon) =>
      ["simple", "martial"].includes(weapon.proficiency),
    );
  }
  if (normalized.includes("marcial")) {
    proficiency = "martial";
  }
  if (normalized.includes("corpo a corpo")) {
    group = "melee";
  }
  if (normalized.includes("distância")) {
    group = "ranged";
  }

  return startingWeapons.filter(
    (weapon) =>
      (!proficiency || weapon.proficiency === proficiency) &&
      (!group || weapon.group === group),
  );
}

export function findCatalogItem(label: string): CatalogMatch | null {
  const normalized = label.toLocaleLowerCase("pt-BR").trim();
  const aliases: Record<string, string> = {
    "rações de viagem": "travel-ration",
    "ração de viagem": "travel-ration",
    flechas: "arrows",
    manoplas: "gauntlet",
    "instrumento musical exótico": "musical-instrument",
  };
  // "Pá (mesmas estatísticas de uma lança)" conta como a arma citada.
  const sameAs = normalized.match(/\((?:mesmas )?estatísticas de uma? (.+)\)/);
  if (sameAs) {
    return findCatalogItem(sameAs[1]!);
  }
  const alias = normalized.startsWith("instrumentos de ofício")
    ? "craft-tools"
    : aliases[normalized];

  if (alias) {
    const weapon = weapons.find(({ id }) => id === alias);
    if (weapon) {
      return { type: "weapon", item: weapon };
    }
    const item = equipmentItems.find(({ id }) => id === alias);
    if (item) {
      return { type: "item", item };
    }
    const ammo = ammunition.find(({ id }) => id === alias);
    if (ammo) {
      return { type: "ammunition", item: ammo };
    }
  }

  const weapon = weapons.find(
    (item) => item.name.toLocaleLowerCase("pt-BR") === normalized,
  );
  if (weapon) {
    return { type: "weapon", item: weapon };
  }

  const equipment = equipmentItems.find(
    (item) => item.name.toLocaleLowerCase("pt-BR") === normalized,
  );
  if (equipment) {
    return { type: "item", item: equipment };
  }

  const ammo = ammunition.find(
    (item) => item.name.toLocaleLowerCase("pt-BR") === normalized,
  );
  if (ammo) {
    return { type: "ammunition", item: ammo };
  }

  return null;
}

// Nome exibido de um item do inventário. Itens sem custo em espaços (como a
// mochila) ficam fora de `inventoryOptions`, então o catálogo completo entra
// como alternativa antes de cair no id.
export function getInventoryItemName(entry: EquipmentEntry) {
  if (entry.type === "custom") {
    return entry.name;
  }
  return (
    entry.displayName ||
    inventoryOptions.find(
      (item) => item.type === entry.type && item.id === entry.id,
    )?.name ||
    (entry.type === "item" &&
      equipmentItems.find(({ id }) => id === entry.id)?.name) ||
    entry.id
  );
}
