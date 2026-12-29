import type { EquipmentEntry } from "./creation-draft.ts";
import { originStartingEquipment } from "@/features/character-sheet/lib/rules/data/origin-equipment.ts";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.ts";
import { weapons } from "@/features/character-sheet/lib/rules/data/weapons.ts";
import {
  findCatalogItem,
  getWeaponOptions,
} from "@/features/character-sheet/lib/rules/inventory-catalog.ts";

export const startingCommonItems = ["backpack", "bedroll", "traveler-clothes"];

// O que o jogador preenche para cada item inicial da origem, pelo índice.
export type OriginItemChoice = {
  selection?: string;
  weaponId?: string;
  item?: string;
  value?: string | number;
  items?: { item?: string; value?: string | number }[];
  skillId?: string;
};

type InventoryEntryInput = {
  label: string;
  quantity?: number;
  originId?: string;
  entryIndex?: number | string;
  weaponId?: string;
  metadata?: Partial<EquipmentEntry>;
};

export function createInventoryEntry({
  label,
  quantity = 1,
  originId,
  entryIndex,
  weaponId,
  metadata = {},
}: InventoryEntryInput): EquipmentEntry {
  const weaponOptions = getWeaponOptions(label);
  const selectedWeapon =
    weaponOptions.find(({ id }) => id === weaponId) ||
    // Fichas salvas podem ter uma arma mágica, que já foi oferecida aqui.
    weapons.find(({ id, specific }) => specific && id === weaponId) ||
    weaponOptions[0];
  if (weaponOptions.length > 0 && selectedWeapon) {
    return {
      type: "weapon",
      id: selectedWeapon.id,
      quantity,
      source: "starting-equipment",
      displayName: selectedWeapon.name,
      ...metadata,
    };
  }

  const catalogEntry = findCatalogItem(label);
  if (catalogEntry) {
    return {
      type: catalogEntry.type,
      id: catalogEntry.item.id,
      quantity:
        catalogEntry.type === "ammunition" &&
        label === "Flechas" &&
        quantity === 20
          ? 1
          : quantity,
      source: "starting-equipment",
      ...(catalogEntry.item.name !== label
        ? { displayName: label === "Flechas" ? "Flechas (20)" : label }
        : {}),
      ...metadata,
    };
  }

  return {
    type: "custom",
    id: "origin-" + originId + "-" + entryIndex + "-" + quantity,
    name: label,
    spaces: null,
    quantity,
    source: "starting-equipment",
    ...metadata,
  };
}

export function getOriginStartingItems(
  originId: string,
  choices: Record<number, OriginItemChoice | undefined>,
): EquipmentEntry[] {
  const entries = originStartingEquipment[originId] || [];

  return entries.flatMap((entry, index) => {
    if (entry.dice) {
      return [
        {
          type: "custom",
          id: "origin-" + originId + "-" + index,
          name: entry.item + " — " + entry.dice,
          spaces: null,
          quantity: 1,
          source: "starting-equipment",
          description: "Dinheiro inicial concedido pela origem.",
        },
      ];
    }

    if (entry.chooseOne) {
      const selection = choices[index]?.selection || entry.chooseOne[0];
      return [
        createInventoryEntry({
          label: selection!,
          originId,
          entryIndex: index,
          weaponId: choices[index]?.weaponId,
          metadata: { description: entry.effect || entry.description || "" },
        }),
      ];
    }

    if (entry.chooseItem) {
      const item = choices[index]?.item?.trim();
      const value = choices[index]?.value;
      if (
        !item ||
        value === "" ||
        !Number.isFinite(Number(value)) ||
        Number(value) < 0 ||
        Number(value) > entry.maximumValue!
      ) {
        return [];
      }
      return [
        createInventoryEntry({
          label: item,
          originId,
          entryIndex: index,
          metadata: {
            value: Number(value),
            description: entry.description || "",
          },
        }),
      ];
    }

    if (entry.chooseItems) {
      const selectedItems = choices[index]?.items || [];
      const totalValue = selectedItems.reduce(
        (total, selected) => total + Number(selected.value || 0),
        0,
      );
      const hasInvalidItem = selectedItems.some(
        (selected) =>
          !selected.item?.trim() ||
          selected.value === "" ||
          !Number.isFinite(Number(selected.value)) ||
          Number(selected.value) < 0,
      );
      if (
        selectedItems.length === 0 ||
        hasInvalidItem ||
        totalValue > entry.maximumTotalValue!
      ) {
        return [];
      }
      return selectedItems.map((selected, selectedIndex) =>
        createInventoryEntry({
          label: selected.item!.trim(),
          quantity: 1,
          originId,
          entryIndex: index + "-" + selectedIndex,
          metadata: { value: Number(selected.value) || 0 },
        }),
      );
    }

    if (!entry.item) {
      return [];
    }

    const weaponOptions = getWeaponOptions(entry.item);
    const selectedSkill = choices[index]?.skillId;
    if (entry.chooseSkill && !selectedSkill) {
      return [];
    }
    return [
      createInventoryEntry({
        label: entry.item,
        originId,
        entryIndex: index,
        weaponId: choices[index]?.weaponId,
        quantity: entry.quantity || 1,
        metadata: {
          value: entry.value,
          // Espaços informados pelo livro para itens fora do catálogo.
          ...(Number.isFinite(entry.spaces) ? { spaces: entry.spaces } : {}),
          apparentValue: entry.apparentValue,
          actualValue: entry.actualValue,
          selectedSkill,
          description: [
            entry.effect,
            entry.description,
            entry.examples?.join(", "),
            selectedSkill
              ? "Benefício aplicado a " +
                (skills[selectedSkill]?.name || selectedSkill) +
                "."
              : "",
            weaponOptions.length
              ? "Estatísticas de " +
                (weapons.find(({ id }) => id === choices[index]?.weaponId)
                  ?.name || weaponOptions[0]!.name) +
                "."
              : "",
          ]
            .filter(Boolean)
            .join(" "),
        },
      }),
    ];
  });
}
