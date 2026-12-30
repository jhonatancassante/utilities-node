"use client";

import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import HelpToggle from "@/components/HelpToggle";
import FieldError from "@/components/FieldError";
import NumberField from "@/components/NumberField";
import TextField from "@/components/TextField";
import type { CharacterCreation } from "@/features/character-sheet/hooks/use-character-draft.ts";
import type { CreationView } from "@/features/character-sheet/lib/creation-view.ts";
import type {
  ClassEquipmentChoices,
  DraftEquipment,
  EquipmentEntry,
  EquipmentType,
} from "@/features/character-sheet/lib/rules/creation-draft.ts";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";
import { originStartingEquipment } from "@/features/character-sheet/lib/rules/data/origin-equipment.ts";
import { specialMaterials } from "@/features/character-sheet/lib/rules/data/special-materials.ts";
import {
  weapons,
  type Weapon,
} from "@/features/character-sheet/lib/rules/data/weapons.ts";
import {
  getInventoryItemName,
  inventoryOptions,
} from "@/features/character-sheet/lib/rules/inventory-catalog.ts";
import {
  describeEquipmentUse,
  getItemUseSlot,
} from "@/features/character-sheet/lib/rules/equipment-use.ts";
import { getCompatibleMaterials } from "@/features/character-sheet/lib/rules/equipment.ts";
import {
  collectProficiencies,
  isWeaponProficient,
} from "@/features/character-sheet/lib/rules/proficiency.ts";
import { getEnchantableKind } from "@/features/character-sheet/lib/rules/enchantments.ts";
import { armors } from "@/features/character-sheet/lib/rules/data/armors.ts";
import { equipmentItems } from "@/features/character-sheet/lib/rules/data/items.ts";
import {
  resolveOriginStartingEquipment,
  type StartingItemChoice,
} from "@/features/character-sheet/lib/rules/origin-equipment.ts";
import {
  getOriginStartingItems,
  startingCommonItems,
  type OriginItemChoice,
} from "@/features/character-sheet/lib/rules/starting-items.ts";

import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import EquippedGear from "@/features/character-sheet/components/EquippedGear";
import InventoryRow from "@/features/character-sheet/components/InventoryRow";
import OriginEquipment from "@/features/character-sheet/components/OriginEquipment";
import StartingEquipment from "@/features/character-sheet/components/StartingEquipment";
import { InventoryNote } from "@/features/character-sheet/components/InventorySection";
import styles from "./index.module.css";

type EquipmentInventoryProps = {
  value?: Partial<DraftEquipment>;
  onChange: (equipment: DraftEquipment) => void;
  onStartingEquipmentChange?: CharacterCreation["actions"]["applyStartingEquipment"];
  onOriginEquipmentErrorsChange?: (errors: string[]) => void;
  onOriginMoneyChange?: (total: number) => void;
  originMoneyBonus?: number;
  classId: string;
  originId: string;
  summary: CreationView["summaryEquipmentLoad"];
  movement: CreationView["summaryMovement"];
  trainedSkillIds?: string[];
  getFieldErrors: CharacterCreation["getFieldErrors"];
};

function createCustomItemId() {
  return "custom-" + Date.now();
}

const catalogOptions = inventoryOptions.map((item) => ({
  id: `${item.type}:${item.id}`,
  name: `${item.name} — ${item.spaces} espaço(s) (${item.categoryLabel})`,
  source: item.source,
}));

// Material especial aplicável a uma entrada do inventário (armas e esotéricos).
function getEntryMaterials(entry: EquipmentEntry) {
  const catalogWeapon =
    entry.type === "weapon" && weapons.find(({ id }) => id === entry.id);

  // Armas mágicas específicas já vêm prontas: não recebem material especial.
  if ((catalogWeapon as Weapon | undefined)?.specific) {
    return [];
  }
  const category =
    entry.type === "weapon"
      ? "weapon"
      : entry.type === "item" &&
          equipmentItems.find(({ id }) => id === entry.id)?.category ===
            "esoteric"
        ? "esoteric"
        : null;

  return category
    ? getCompatibleMaterials({ itemCategory: category, itemId: entry.id })
    : [];
}

function getMaterialEffectText(entry: EquipmentEntry) {
  const material = specialMaterials.find(({ id }) => id === entry.materialId);
  const key = entry.type === "weapon" ? "weapon" : "esoteric";

  return material
    ? [material.effect[key], material.effect.any].filter(Boolean).join(" ")
    : undefined;
}

function getEntryEffectText(entry: EquipmentEntry) {
  if (entry.type === "item") {
    return equipmentItems.find(({ id }) => id === entry.id)?.effect;
  }
  if (entry.type === "weapon") {
    return weapons.find(({ id }) => id === entry.id)?.effect;
  }

  return entry.type === "armor"
    ? armors.find(({ id }) => id === entry.id)?.effect
    : undefined;
}

// Tipo de encanto aceito pela entrada (nenhum para itens mágicos específicos
// e para peças de armadura/escudo, que são encantadas na seção de equipados).
function getEntryEnchantmentKind(entry: EquipmentEntry) {
  if (entry.type === "armor") {
    return null;
  }
  const catalog =
    entry.type === "weapon"
      ? weapons.find(({ id }) => id === entry.id)
      : entry.type === "item"
        ? equipmentItems.find(({ id }) => id === entry.id)
        : null;

  return getEnchantableKind(entry.type, catalog);
}

type OriginChoices = Record<number, OriginItemChoice | undefined>;

const emptyOriginChoices: OriginChoices = Object.freeze({});

function EquipmentInventory({
  value = {},
  onChange,
  onStartingEquipmentChange,
  onOriginEquipmentErrorsChange,
  onOriginMoneyChange,
  originMoneyBonus = 0,
  classId,
  originId,
  summary,
  movement,
  trainedSkillIds,
  getFieldErrors,
}: EquipmentInventoryProps) {
  const [newItem, setNewItem] = useState("");
  const [customName, setCustomName] = useState("");
  const [customSpaces, setCustomSpaces] = useState("");
  // As escolhas do equipamento inicial ficam no rascunho (para exportar e
  // importar a ficha); ao montar, valem só se forem da mesma classe/origem.
  const savedStarting = value.startingEquipment;
  const [classChoices, setClassChoices] = useState<ClassEquipmentChoices>({
    simpleWeaponId: "dagger",
    martialWeaponId: "handaxe",
    armorId: "leather-armor",
    shieldId: "light-shield",
    ...(savedStarting?.classId === classId ? savedStarting.choices?.class : {}),
  });
  const [originChoiceState, setOriginChoiceState] = useState<{
    originId: string;
    choices: OriginChoices;
  }>({
    originId,
    choices:
      savedStarting?.originId === originId
        ? (savedStarting.choices?.origin ?? {})
        : {},
  });
  const originChoices =
    originChoiceState.originId === originId
      ? originChoiceState.choices
      : emptyOriginChoices;
  const equipment: DraftEquipment = {
    ...value,
    armorId: value.armorId || "",
    shieldId: value.shieldId || "",
    items: Array.isArray(value.items) ? value.items : [],
  };
  const selectedClass = classes[classId];
  const useLines = describeEquipmentUse({
    load: summary,
    equipment,
    proficiencies: selectedClass?.proficiencies || [],
  });
  const originEntries = useMemo(
    () => originStartingEquipment[originId] || [],
    [originId],
  );
  // Itens mágicos específicos não são equipamento inicial.
  const { simpleWeapons, wearsStartingArmor } = useMemo(() => {
    const proficiencies = collectProficiencies({
      base: selectedClass?.proficiencies,
    });

    return {
      simpleWeapons: weapons.filter(
        (weapon) =>
          weapon.proficiency === "simple" &&
          !weapon.specific &&
          isWeaponProficient(weapon, proficiencies),
      ),
      wearsStartingArmor: proficiencies.categories.has("light-armor"),
    };
  }, [selectedClass]);
  const martialWeapons = useMemo(
    () =>
      weapons.filter(
        ({ proficiency, specific }) => proficiency === "martial" && !specific,
      ),
    [],
  );
  const originItems = useMemo(
    () => getOriginStartingItems(originId, originChoices),
    [originId, originChoices],
  );
  const originResolution = useMemo(() => {
    if (!originId) {
      return { errors: [] };
    }

    const choices: Record<number, StartingItemChoice> = {};
    originEntries.forEach((entry, index) => {
      const choice = originChoices[index] || {};
      if (entry.chooseOne) {
        choices[index] = choice.selection || entry.chooseOne[0]!;
      } else if (entry.chooseItem) {
        choices[index] = {
          item: choice.item || "",
          value:
            choice.value === "" || choice.value === undefined
              ? NaN
              : Number(choice.value),
        };
      } else if (entry.chooseItems) {
        choices[index] = (choice.items || []).map((item) => ({
          // Falta em arquivo antigo: a validação acusa o erro.
          item: item.item!,
          value:
            item.value === "" || item.value === undefined
              ? NaN
              : Number(item.value),
        }));
      } else if (entry.chooseSkill) {
        choices[index] = choice.skillId || "";
      }
    });

    return resolveOriginStartingEquipment({
      originId,
      choices,
      trainedSkillIds,
    });
  }, [originEntries, originChoices, originId, trainedSkillIds]);

  useEffect(() => {
    onOriginEquipmentErrorsChange?.(originResolution.errors);
  }, [onOriginEquipmentErrorsChange, originResolution.errors]);

  useEffect(() => {
    if (!onStartingEquipmentChange || !selectedClass) {
      return;
    }

    const proficientWithMartialWeapons =
      selectedClass.proficiencies.includes("martial-weapons");
    const proficientWithShields =
      selectedClass.proficiencies.includes("shields");
    const classItems: EquipmentEntry[] = [
      ...startingCommonItems.map((id): EquipmentEntry => ({
        type: "item",
        id,
        quantity: 1,
        source: "starting-equipment",
      })),
      {
        type: "weapon",
        id: classChoices.simpleWeaponId,
        quantity: 1,
        source: "starting-equipment",
      },
      ...(proficientWithMartialWeapons
        ? [
            {
              type: "weapon" as const,
              id: classChoices.martialWeaponId,
              quantity: 1,
              source: "starting-equipment",
            },
          ]
        : []),
    ];

    const armorId = classId === "arcanist" ? "" : classChoices.armorId;
    const shieldId = proficientWithShields
      ? classChoices.shieldId || "light-shield"
      : "";
    const gearItems = [armorId, shieldId]
      .filter(Boolean)
      .map((id): EquipmentEntry => ({
        type: "armor",
        id,
        quantity: 1,
        source: "starting-equipment",
      }));

    onStartingEquipmentChange({
      classId,
      originId,
      armorId: wearsStartingArmor ? armorId : "",
      shieldId,
      items: [...classItems, ...gearItems, ...originItems],
      choices: { class: classChoices, origin: originChoices },
    });
  }, [
    classChoices,
    classId,
    onStartingEquipmentChange,
    originChoices,
    originId,
    originItems,
    selectedClass,
    wearsStartingArmor,
  ]);

  function updateEquipment(changes: Partial<DraftEquipment>) {
    onChange({ ...equipment, ...changes });
  }

  function updateItemAt(index: number, changes: Partial<EquipmentEntry>) {
    updateEquipment({
      items: equipment.items.map((entry, itemIndex) =>
        itemIndex === index ? { ...entry, ...changes } : entry,
      ),
    });
  }

  function updateOriginChoice(index: number, changes: OriginItemChoice) {
    setOriginChoiceState((current) => {
      const currentChoices =
        current.originId === originId ? current.choices : {};
      return {
        originId,
        choices: {
          ...currentChoices,
          [index]: { ...(currentChoices[index] || {}), ...changes },
        },
      };
    });
  }

  // Ao remover a última cópia de uma armadura ou escudo, ele deixa de estar
  // equipado.
  function removeItem(index: number) {
    const removed = equipment.items[index]!;
    const items = equipment.items.filter((_, itemIndex) => itemIndex !== index);
    const stillListed = items.some(
      ({ type, id }) => type === "armor" && id === removed.id,
    );
    const changes: Partial<DraftEquipment> = { items };
    if (removed.type === "armor" && !stillListed) {
      if (equipment.armorId === removed.id) {
        changes.armorId = "";
      }
      if (equipment.shieldId === removed.id) {
        changes.shieldId = "";
      }
    }
    updateEquipment(changes);
  }

  function addItem() {
    if (!newItem) {
      return;
    }
    const [type, id] = newItem.split(":") as [EquipmentType, string];
    const existing = equipment.items.find(
      (item) =>
        item.type === type &&
        item.id === id &&
        item.source !== "starting-equipment",
    );
    const items = existing
      ? equipment.items.map((item) =>
          item === existing
            ? { ...item, quantity: item.quantity + 1, source: "manual" }
            : item,
        )
      : [...equipment.items, { type, id, quantity: 1 }];
    updateEquipment({ items });
    setNewItem("");
  }

  function addCustomItem() {
    const name = customName.trim();
    if (!name) {
      return;
    }
    const spaces = customSpaces === "" ? null : Number(customSpaces);
    if (spaces !== null && (!Number.isFinite(spaces) || spaces < 0)) {
      return;
    }
    const id = createCustomItemId();
    updateEquipment({
      items: [
        ...equipment.items,
        { type: "custom", id, name, spaces, quantity: 1 },
      ],
    });
    setCustomName("");
    setCustomSpaces("");
  }

  const handsError = getFieldErrors("hands").join(" ");

  return (
    <div className={styles.inventory}>
      <StartingEquipment
        classId={classId}
        selectedClass={selectedClass}
        classChoices={classChoices}
        setClassChoices={setClassChoices}
        simpleWeapons={simpleWeapons}
        martialWeapons={martialWeapons}
        wearsStartingArmor={wearsStartingArmor}
      />
      <OriginEquipment
        originId={originId}
        originEntries={originEntries}
        originChoices={originChoices}
        updateOriginChoice={updateOriginChoice}
        error={getFieldErrors("originEquipment").join(" ")}
        onOriginMoneyChange={onOriginMoneyChange}
        originMoneyBonus={originMoneyBonus}
        trainedSkillIds={trainedSkillIds}
      />

      <div className={styles.addItem}>
        <PowerChoiceList
          label="Adicionar item do catálogo"
          name="Adicionar item do catálogo"
          compact
          allowEmpty={false}
          emptyLabel="Selecione uma arma, armadura, item ou munição"
          options={catalogOptions}
          selected={newItem}
          onChange={setNewItem}
        />
        <Button onClick={addItem} disabled={!newItem}>
          Adicionar
        </Button>
      </div>
      <div className={styles.customItem}>
        <TextField
          label="Item inicial ou personalizado"
          compact
          value={customName}
          onChange={(event) => setCustomName(event.target.value)}
          placeholder="Ex.: ferramenta agrícola, uniforme militar..."
        />
        <NumberField
          label="Espaços de carga (opcional)"
          compact
          min="0"
          step="0.5"
          value={customSpaces}
          onChange={(event) => setCustomSpaces(event.target.value)}
          placeholder="Não definido"
        />
        <Button onClick={addCustomItem} disabled={!customName.trim()}>
          Adicionar item
        </Button>
        <div className={styles.fullRow}>
          <HelpToggle>
            <p>
              Use para registrar itens que não existam no catálogo. Se o livro
              não definir espaços, deixe o campo em branco.
            </p>
          </HelpToggle>
        </div>
      </div>
      {equipment.items.length ? (
        <ul
          className={styles.itemList}
          aria-describedby={
            getFieldErrors("inventory").length ? "inventory-error" : undefined
          }
        >
          {equipment.items.map((item, index) => (
            <InventoryRow
              key={item.type + ":" + item.id + ":" + index}
              item={item}
              index={index}
              name={getInventoryItemName(item)}
              effectText={getEntryEffectText(item)}
              useSlot={getItemUseSlot(item)}
              onInUseChange={(inUse) => updateItemAt(index, { inUse })}
              handsError={handsError}
              materialOptions={getEntryMaterials(item).map((material) => ({
                id: material.id,
                name: material.name,
                source: material.source,
              }))}
              materialEffectText={getMaterialEffectText(item)}
              onMaterialChange={(materialId) =>
                updateItemAt(index, { materialId })
              }
              enchantmentKind={getEntryEnchantmentKind(item)}
              onEnchantmentsChange={(enchantmentIds) =>
                updateItemAt(index, { enchantmentIds })
              }
              onQuantityChange={(quantity) =>
                updateEquipment({
                  items: equipment.items.map((entry, itemIndex) =>
                    itemIndex === index ? { ...entry, quantity } : entry,
                  ),
                })
              }
              onRemove={() => removeItem(index)}
            />
          ))}
        </ul>
      ) : (
        <InventoryNote>Nenhum item adicional no inventário.</InventoryNote>
      )}
      <FieldError id="inventory-error">
        {getFieldErrors("inventory").join(" ")}
      </FieldError>
      <EquippedGear
        equipment={equipment}
        onChange={updateEquipment}
        armorError={getFieldErrors("armor").join(" ")}
        shieldError={[
          ...getFieldErrors("shield"),
          ...(equipment.shieldId ? getFieldErrors("hands") : []),
        ].join(" ")}
      />
      <NumberField
        label="Moedas carregadas (cada 1.000 ocupam 1 espaço)"
        compact
        min="0"
        step="1"
        value={equipment.coins ?? 0}
        onChange={(event) =>
          updateEquipment({
            coins: Math.max(0, Math.trunc(Number(event.target.value) || 0)),
          })
        }
      />
      {summary && (
        <div className={summary.cannotCarry ? styles.warning : styles.summary}>
          <strong>
            Carga: {summary.carriedSpaces}/{summary.carryingCapacity} espaços
          </strong>
          <span>
            Capacidade máxima: {summary.maximumCapacity} espaços · Penalidade de
            armadura: {summary.armorPenalty}
          </span>
          <span>
            Defesa dos equipamentos: +
            {summary.armorDefense + summary.shieldDefense} · Deslocamento
            terrestre final: {movement?.land ?? "—"} m
          </span>
          {useLines.map((line) => (
            <span key={line}>{line}</span>
          ))}
          {summary.overloaded && (
            <span>
              Sobrecarregado: −5 nas perícias afetadas e −3 m de deslocamento.
            </span>
          )}
          <FieldError id="equipment-load-error">
            {getFieldErrors("load").join(" ")}
          </FieldError>
        </div>
      )}
    </div>
  );
}

export default EquipmentInventory;
