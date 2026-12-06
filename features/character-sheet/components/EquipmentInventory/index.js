import { useEffect, useMemo, useState } from "react";

import Button from "@/components/Button";
import HelpToggle from "@/components/HelpToggle";
import NumberField from "@/components/NumberField";
import SelectField from "@/components/SelectField";
import TextField from "@/components/TextField";
import { armors } from "@/features/character-sheet/lib/rules/data/armors.js";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.js";
import { originStartingEquipment } from "@/features/character-sheet/lib/rules/data/origin-equipment.js";
import { weapons } from "@/features/character-sheet/lib/rules/data/weapons.js";
import { inventoryOptions } from "@/features/character-sheet/lib/rules/inventory-catalog.js";
import { resolveOriginStartingEquipment } from "@/features/character-sheet/lib/rules/origin-equipment.js";
import {
  getOriginStartingItems,
  startingCommonItems,
} from "@/features/character-sheet/lib/rules/starting-items.js";

import InventoryRow from "@/features/character-sheet/components/InventoryRow";
import OriginEquipment from "@/features/character-sheet/components/OriginEquipment";
import StartingEquipment from "@/features/character-sheet/components/StartingEquipment";
import styles from "./EquipmentInventory.module.css";

const emptyOriginChoices = Object.freeze({});

function EquipmentInventory({
  value = {},
  onChange,
  onStartingEquipmentChange,
  onStartingEquipmentValidationChange,
  onOriginMoneyChange,
  originMoneyBonus = 0,
  classId,
  originId,
  summary,
  movement,
}) {
  const [newItem, setNewItem] = useState("");
  const [customName, setCustomName] = useState("");
  const [customSpaces, setCustomSpaces] = useState("");
  const [classChoices, setClassChoices] = useState({
    simpleWeaponId: "dagger",
    martialWeaponId: "handaxe",
    armorId: "leather-armor",
    shieldId: "light-shield",
  });
  const [originChoiceState, setOriginChoiceState] = useState({
    originId,
    choices: {},
  });
  const originChoices =
    originChoiceState.originId === originId
      ? originChoiceState.choices
      : emptyOriginChoices;
  const equipment = {
    ...value,
    armorId: value.armorId || "",
    shieldId: value.shieldId || "",
    items: Array.isArray(value.items) ? value.items : [],
  };
  const selectedClass = classes[classId];
  const originEntries = useMemo(
    () => originStartingEquipment[originId] || [],
    [originId],
  );
  const simpleWeapons = useMemo(
    () => weapons.filter(({ proficiency }) => proficiency === "simple"),
    [],
  );
  const martialWeapons = useMemo(
    () => weapons.filter(({ proficiency }) => proficiency === "martial"),
    [],
  );
  const originItems = useMemo(
    () => getOriginStartingItems(originId, originChoices),
    [originId, originChoices],
  );
  const originResolution = useMemo(() => {
    if (!originId) {
      return { valid: true, errors: [] };
    }

    const choices = {};
    originEntries.forEach((entry, index) => {
      const choice = originChoices[index] || {};
      if (entry.chooseOne) {
        choices[index] = choice.selection || entry.chooseOne[0];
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
          item: item.item,
          value:
            item.value === "" || item.value === undefined
              ? NaN
              : Number(item.value),
        }));
      } else if (entry.chooseSkill) {
        choices[index] = choice.skillId || "";
      }
    });

    return resolveOriginStartingEquipment({ originId, choices });
  }, [originEntries, originChoices, originId]);

  useEffect(() => {
    onStartingEquipmentValidationChange?.(originResolution.valid);
  }, [onStartingEquipmentValidationChange, originResolution.valid]);

  useEffect(() => {
    if (!onStartingEquipmentChange || !selectedClass) {
      return;
    }

    const proficientWithMartialWeapons =
      selectedClass.proficiencies.includes("martial-weapons");
    const proficientWithShields =
      selectedClass.proficiencies.includes("shields");
    const classItems = [
      ...startingCommonItems.map((id) => ({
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
              type: "weapon",
              id: classChoices.martialWeaponId,
              quantity: 1,
              source: "starting-equipment",
            },
          ]
        : []),
    ];

    onStartingEquipmentChange({
      classId,
      originId,
      armorId: classId === "arcanist" ? "" : classChoices.armorId,
      shieldId: proficientWithShields
        ? classChoices.shieldId || "light-shield"
        : "",
      items: [...classItems, ...originItems],
    });
  }, [
    classChoices,
    classId,
    onStartingEquipmentChange,
    originId,
    originItems,
    selectedClass,
  ]);

  function updateEquipment(changes) {
    onChange({ ...equipment, ...changes });
  }

  function updateOriginChoice(index, changes) {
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

  function addItem() {
    if (!newItem) {
      return;
    }
    const [type, id] = newItem.split(":");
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
    const id = "custom-" + Date.now();
    updateEquipment({
      items: [
        ...equipment.items,
        { type: "custom", id, name, spaces, quantity: 1 },
      ],
    });
    setCustomName("");
    setCustomSpaces("");
  }

  function getItemName(entry) {
    if (entry.type === "custom") {
      return entry.name;
    }
    return (
      entry.displayName ||
      inventoryOptions.find(
        (item) => item.type === entry.type && item.id === entry.id,
      )?.name ||
      entry.id
    );
  }

  return (
    <div className={styles.inventory}>
      <StartingEquipment
        classId={classId}
        selectedClass={selectedClass}
        classChoices={classChoices}
        setClassChoices={setClassChoices}
        simpleWeapons={simpleWeapons}
        martialWeapons={martialWeapons}
      />
      <OriginEquipment
        originId={originId}
        originEntries={originEntries}
        originChoices={originChoices}
        updateOriginChoice={updateOriginChoice}
        originResolution={originResolution}
        onOriginMoneyChange={onOriginMoneyChange}
        originMoneyBonus={originMoneyBonus}
      />

      <div className={styles.equipmentGrid}>
        <SelectField
          label="Armadura vestida"
          compact
          value={equipment.armorId}
          onChange={(event) => {
            setClassChoices((current) => ({
              ...current,
              armorId: event.target.value,
            }));
            updateEquipment({ armorId: event.target.value });
          }}
        >
          <option value="">Nenhuma</option>
          {armors
            .filter((armor) => armor.category !== "shield")
            .map((armor) => (
              <option value={armor.id} key={armor.id}>
                {armor.name} — Defesa +{armor.defenseBonus}, penalidade{" "}
                {armor.armorPenalty}
              </option>
            ))}
        </SelectField>
        <SelectField
          label="Escudo equipado"
          compact
          value={equipment.shieldId}
          onChange={(event) =>
            updateEquipment({ shieldId: event.target.value })
          }
        >
          <option value="">Nenhum</option>
          {armors
            .filter((armor) => armor.category === "shield")
            .map((shield) => (
              <option value={shield.id} key={shield.id}>
                {shield.name} — Defesa +{shield.defenseBonus}, penalidade{" "}
                {shield.armorPenalty}
              </option>
            ))}
        </SelectField>
      </div>
      <div className={styles.addItem}>
        <SelectField
          label="Adicionar item do catálogo"
          compact
          value={newItem}
          onChange={(event) => setNewItem(event.target.value)}
        >
          <option value="">Selecione uma arma, item ou munição</option>
          {inventoryOptions.map((item) => (
            <option
              value={item.type + ":" + item.id}
              key={item.type + ":" + item.id}
            >
              {item.name} — {item.spaces} espaço(s) ({item.categoryLabel})
            </option>
          ))}
        </SelectField>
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
        <ul className={styles.itemList}>
          {equipment.items.map((item, index) => (
            <InventoryRow
              key={item.type + ":" + item.id + ":" + index}
              item={item}
              index={index}
              name={getItemName(item)}
              onQuantityChange={(quantity) =>
                updateEquipment({
                  items: equipment.items.map((entry, itemIndex) =>
                    itemIndex === index ? { ...entry, quantity } : entry,
                  ),
                })
              }
              onRemove={() =>
                updateEquipment({
                  items: equipment.items.filter(
                    (_, itemIndex) => itemIndex !== index,
                  ),
                })
              }
            />
          ))}
        </ul>
      ) : (
        <p className={styles.note}>Nenhum item adicional no inventário.</p>
      )}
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
          {summary.overloaded && (
            <span>
              Sobrecarregado: −5 nas perícias afetadas e −3 m de deslocamento.
            </span>
          )}
          {summary.cannotCarry && (
            <span>
              Carga acima do dobro da capacidade. Remova itens para validar a
              ficha.
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export default EquipmentInventory;
