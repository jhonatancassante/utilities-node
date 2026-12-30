"use client";

import { useEffect, useMemo, useState } from "react";

import { PlusIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { ItemGroup } from "@/components/ui/item";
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
  HELD_ITEM_LIMIT,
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
  getOriginStartingItems,
  startingCommonItems,
  type OriginItemChoice,
} from "@/features/character-sheet/lib/rules/starting-items.ts";

import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import EquippedGear from "@/features/character-sheet/components/EquippedGear";
import LoadMeter from "@/features/character-sheet/components/LoadMeter";
import InventoryRow from "@/features/character-sheet/components/InventoryRow";
import OriginEquipment from "@/features/character-sheet/components/OriginEquipment";
import StartingEquipment from "@/features/character-sheet/components/StartingEquipment";
import {
  SheetHelper,
  SheetSubSection,
} from "@/features/character-sheet/components/SheetSection";

type EquipmentInventoryProps = {
  value?: Partial<DraftEquipment>;
  onChange: (equipment: DraftEquipment) => void;
  onStartingEquipmentChange?: CharacterCreation["actions"]["applyStartingEquipment"];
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
  // A primeira linha (mãos e itens vestidos) aparece em selos.
  const useLines = describeEquipmentUse({
    load: summary,
    equipment,
    proficiencies: selectedClass?.proficiencies || [],
  }).slice(1);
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
    <>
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

      <SheetSubSection as="section">
        <h3>Itens carregados</h3>
        <div className="grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
          <PowerChoiceList
            label="Adicionar item do catálogo"
            name="Adicionar item do catálogo"
            allowEmpty={false}
            emptyLabel="Selecione uma arma, armadura, item ou munição"
            options={catalogOptions}
            selected={newItem}
            onChange={setNewItem}
          />
          <Button variant="outline" onClick={addItem} disabled={!newItem}>
            <PlusIcon />
            Adicionar
          </Button>
        </div>
        <div className="grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_--spacing(52)_auto]">
          <TextField
            label="Item inicial ou personalizado"
            value={customName}
            onChange={(event) => setCustomName(event.target.value)}
            placeholder="Ex.: ferramenta agrícola, uniforme militar..."
          />
          <NumberField
            label="Espaços de carga (opcional)"
            min="0"
            step="0.5"
            value={customSpaces}
            onChange={(event) => setCustomSpaces(event.target.value)}
            placeholder="Não definido"
          />
          <Button
            variant="outline"
            onClick={addCustomItem}
            disabled={!customName.trim()}
          >
            <PlusIcon />
            Adicionar item
          </Button>
        </div>
        <SheetHelper>
          Use o item personalizado para registrar o que não existe no catálogo.
          Se o livro não definir espaços, deixe o campo em branco.
        </SheetHelper>
        {equipment.items.length ? (
          <ItemGroup
            className="gap-2"
            aria-describedby={
              getFieldErrors("inventory").length ? "inventory-error" : undefined
            }
          >
            {equipment.items.map((item, index) => (
              <InventoryRow
                key={item.type + ":" + item.id + ":" + index}
                item={item}
                equipped={
                  item.type === "armor" &&
                  [equipment.armorId, equipment.shieldId].includes(item.id)
                }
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
          </ItemGroup>
        ) : (
          <SheetHelper>Nenhum item adicional no inventário.</SheetHelper>
        )}
        <FieldError id="inventory-error">
          {getFieldErrors("inventory").join(" ")}
        </FieldError>
      </SheetSubSection>
      <EquippedGear
        equipment={equipment}
        onChange={updateEquipment}
        armorError={getFieldErrors("armor").join(" ")}
        shieldError={[
          ...getFieldErrors("shield"),
          ...(equipment.shieldId ? getFieldErrors("hands") : []),
        ].join(" ")}
      />
      <SheetSubSection
        as="section"
        label="Carga"
        error={getFieldErrors("load").join(" ")}
        errorId="equipment-load-error"
      >
        <h3>Carga</h3>
        <NumberField
          label="Moedas carregadas (cada 1.000 ocupam 1 espaço)"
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
          <>
            <LoadMeter
              carried={summary.carriedSpaces}
              capacity={summary.carryingCapacity}
              overloaded={summary.overloaded}
            />
            <div className="flex flex-wrap gap-1.5">
              <Badge
                variant={
                  summary.heldHands > HELD_ITEM_LIMIT
                    ? "destructive"
                    : "secondary"
                }
              >
                Mãos ocupadas: {summary.heldHands}/{HELD_ITEM_LIMIT}
              </Badge>
              <Badge variant="secondary">
                Itens vestidos: {summary.wornItemCount}/{summary.wornItemLimit}
              </Badge>
              <Badge variant="secondary">
                Capacidade máxima: {summary.maximumCapacity} espaços
              </Badge>
              <Badge variant="secondary">
                Defesa: +{summary.armorDefense + summary.shieldDefense}
              </Badge>
              <Badge variant="secondary">
                Penalidade de armadura: {summary.armorPenalty}
              </Badge>
              <Badge variant="secondary">
                Deslocamento: {movement?.land ?? "—"} m
              </Badge>
            </div>
            <ul className="flex flex-col gap-1 text-sm text-muted-foreground empty:hidden">
              {summary.overloaded && (
                <li className="text-destructive">
                  Sobrecarregado: −5 nas perícias afetadas e −3 m de
                  deslocamento.
                </li>
              )}
              {useLines.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </>
        )}
      </SheetSubSection>
    </>
  );
}

export default EquipmentInventory;
