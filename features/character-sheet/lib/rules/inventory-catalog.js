import { ammunition } from "@/features/character-sheet/lib/rules/data/ammunition.js";
import { armors } from "@/features/character-sheet/lib/rules/data/armors.js";
import { equipmentItems } from "@/features/character-sheet/lib/rules/data/items.js";
import { weapons } from "@/features/character-sheet/lib/rules/data/weapons.js";

export const inventoryOptions = [
  ...weapons.map((item) => ({
    ...item,
    type: "weapon",
    categoryLabel: "Arma",
  })),
  ...equipmentItems
    .filter((item) => Number.isFinite(item.spaces))
    .map((item) => ({ ...item, type: "item", categoryLabel: "Item" })),
  ...armors.map((item) => ({
    ...item,
    type: "armor",
    categoryLabel: item.category === "shield" ? "Escudo" : "Armadura",
  })),
  ...ammunition.map((item) => ({
    ...item,
    type: "ammunition",
    categoryLabel: "Munição",
  })),
].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

export function getWeaponOptions(label) {
  const normalized = label.toLocaleLowerCase("pt-BR");
  let proficiency;
  let group;

  if (!normalized.includes("arma")) {
    return [];
  }
  if (normalized.includes("simples")) {
    proficiency = "simple";
  }
  if (normalized.includes("marcial") && normalized.includes("exótica")) {
    return weapons.filter((weapon) =>
      ["martial", "exotic"].includes(weapon.proficiency),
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

  return weapons.filter(
    (weapon) =>
      (!proficiency || weapon.proficiency === proficiency) &&
      (!group || weapon.group === group),
  );
}

export function findCatalogItem(label) {
  const normalized = label.toLocaleLowerCase("pt-BR").trim();
  const aliases = {
    "ferramenta agrícola (estatísticas de uma lança)": "spear",
    "ferramenta pesada (estatísticas de uma maça)": "mace",
    "martelo de carne (estatísticas de uma clava)": "club",
    "instrumentos de ofício": "craft-tools",
    "instrumentos de ofício (qualquer)": "craft-tools",
    "instrumentos de ofício (alquimista)": "craft-tools",
    "rações de viagem": "travel-ration",
    flechas: "arrows",
    "instrumento musical exótico": "musical-instrument",
  };
  const alias = aliases[normalized];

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
export function getInventoryItemName(entry) {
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
