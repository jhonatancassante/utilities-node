import type {
  ClassEquipmentChoices,
  DraftEquipment,
  EquipmentEntry,
  StartingEquipmentChoices,
} from "./creation-draft.ts";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";
import { originStartingEquipment } from "@/features/character-sheet/lib/rules/data/origin-equipment.ts";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.ts";
import { weapons } from "@/features/character-sheet/lib/rules/data/weapons.ts";
import {
  findCatalogItem,
  getWeaponOptions,
} from "@/features/character-sheet/lib/rules/inventory-catalog.ts";
import { collectProficiencies } from "@/features/character-sheet/lib/rules/proficiency.ts";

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
  const weaponOptions = getWeaponOptions(label, weaponId);
  const selectedWeapon =
    weaponOptions.find(({ id }) => id === weaponId) || weaponOptions[0];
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

const defaultClassChoices: ClassEquipmentChoices = {
  simpleWeaponId: "dagger",
  martialWeaponId: "handaxe",
  armorId: "leather-armor",
  shieldId: "light-shield",
};

type StartingEquipmentInput = {
  classId: string;
  originId: string;
  startingEquipment: DraftEquipment["startingEquipment"];
};

// As escolhas gravadas só valem para a classe e a origem em que foram feitas.
export function getStartingChoices({
  classId,
  originId,
  startingEquipment: saved,
}: StartingEquipmentInput) {
  return {
    class: {
      ...defaultClassChoices,
      ...(saved?.classId === classId ? saved.choices?.class : {}),
    },
    origin:
      (saved?.originId === originId ? saved.choices?.origin : undefined) ?? {},
  };
}

export function wearsStartingArmor(classId: string) {
  return collectProficiencies({
    base: classes[classId]?.proficiencies,
  }).categories.has("light-armor");
}

function buildStartingEquipment({
  classId,
  originId,
  choices,
}: {
  classId: string;
  originId: string;
  choices: ReturnType<typeof getStartingChoices>;
}) {
  const { proficiencies } = classes[classId]!;
  const armorId = classId === "arcanist" ? "" : choices.class.armorId;
  const shieldId = proficiencies.includes("shields")
    ? choices.class.shieldId || defaultClassChoices.shieldId
    : "";
  const toEntry =
    (type: EquipmentEntry["type"]) =>
    (id: string): EquipmentEntry => ({
      type,
      id,
      quantity: 1,
      source: "starting-equipment",
    });

  return {
    armorId: wearsStartingArmor(classId) ? armorId : "",
    shieldId,
    items: [
      ...startingCommonItems.map(toEntry("item")),
      ...[
        choices.class.simpleWeaponId,
        ...(proficiencies.includes("martial-weapons")
          ? [choices.class.martialWeaponId]
          : []),
      ].map(toEntry("weapon")),
      ...[armorId, shieldId].filter(Boolean).map(toEntry("armor")),
      ...getOriginStartingItems(originId, choices.origin),
    ],
  };
}

// Troca os itens iniciais pelos da classe e da origem atuais. Fica o que a
// pessoa pôs na lista, o que ela vestiu ou tirou e, nos itens iniciais que
// continuam, o material, os encantos e a marca de em uso.
export function applyStartingEquipment(
  equipment: DraftEquipment,
  {
    classId,
    originId,
    changes = {},
  }: { classId: string; originId: string; changes?: StartingEquipmentChoices },
): DraftEquipment {
  if (!classes[classId]) {
    return equipment;
  }

  const saved = equipment.startingEquipment;
  const current = getStartingChoices({
    classId,
    originId,
    startingEquipment: saved,
  });
  const choices = {
    class: { ...current.class, ...changes.class },
    origin: { ...current.origin, ...changes.origin },
  };
  const kit = buildStartingEquipment({ classId, originId, choices });
  const previousKit =
    // A classe gravada vem do arquivo importado, sem conferência.
    saved && Object.hasOwn(classes, saved.classId)
      ? buildStartingEquipment({
          ...saved,
          choices: getStartingChoices({ ...saved, startingEquipment: saved }),
        })
      : { armorId: "", shieldId: "" };

  const previousItems = equipment.items.filter(
    ({ source }) => source === "starting-equipment",
  );
  const items = [
    ...equipment.items.filter(({ source }) => source !== "starting-equipment"),
    ...kit.items.map((item) => {
      const index = previousItems.findIndex(
        ({ type, id }) => type === item.type && id === item.id,
      );

      if (index < 0) {
        return item;
      }

      const [{ inUse, materialId, enchantmentIds }] = previousItems.splice(
        index,
        1,
      ) as [EquipmentEntry];

      return { ...item, inUse, materialId, enchantmentIds };
    }),
  ];

  const wear = (slot: "armorId" | "shieldId") => {
    const worn = equipment[slot];
    const listed =
      !worn || items.some(({ type, id }) => type === "armor" && id === worn);

    return listed && worn !== previousKit[slot] ? worn : kit[slot];
  };
  const armorId = wear("armorId");
  const shieldId = wear("shieldId");

  return {
    ...equipment,
    armorId,
    shieldId,
    // O material e os encantos são da peça que saiu.
    ...(equipment.armorId && equipment.armorId !== armorId
      ? { armorMaterialId: "", armorEnchantmentIds: [] }
      : {}),
    ...(equipment.shieldId && equipment.shieldId !== shieldId
      ? { shieldMaterialId: "", shieldEnchantmentIds: [] }
      : {}),
    items,
    startingEquipment: { classId, originId, choices },
  };
}
