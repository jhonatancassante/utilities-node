import { useEffect, useMemo, useState } from "react";

import Button from "@/components/Button";
import HelpToggle from "@/components/HelpToggle";
import NumberField from "@/components/NumberField";
import SelectField from "@/components/SelectField";
import TextField from "@/components/TextField";
import WarningList from "@/components/WarningList";
import { armors } from "@/features/character-sheet/lib/rules/data/armors.js";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.js";
import { originStartingEquipment } from "@/features/character-sheet/lib/rules/data/origin-equipment.js";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.js";
import { weapons } from "@/features/character-sheet/lib/rules/data/weapons.js";
import { rollNotation } from "@/features/character-sheet/lib/rules/dice.js";
import {
  getWeaponOptions,
  inventoryOptions,
} from "@/features/character-sheet/lib/rules/inventory-catalog.js";
import { resolveOriginStartingEquipment } from "@/features/character-sheet/lib/rules/origin-equipment.js";
import {
  getOriginStartingItems,
  startingCommonItems,
} from "@/features/character-sheet/lib/rules/starting-items.js";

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

  function renderWeaponChoice(label, index) {
    const options = getWeaponOptions(label);
    if (!options.length) {
      return null;
    }
    const selectedId = originChoices[index]?.weaponId || options[0].id;

    return (
      <SelectField
        label="Escolha a arma"
        compact
        value={selectedId}
        onChange={(event) =>
          updateOriginChoice(index, { weaponId: event.target.value })
        }
      >
        {options.map((weapon) => (
          <option value={weapon.id} key={weapon.id}>
            {weapon.name} — {weapon.damage}, {weapon.spaces} espaço(s)
          </option>
        ))}
      </SelectField>
    );
  }

  return (
    <div className={styles.inventory}>
      <section className={styles.startingSection}>
        <h3>Equipamento inicial da classe</h3>
        <p className={styles.note}>
          Mochila, saco de dormir e traje de viajante são adicionados
          automaticamente. As armas e a armadura seguem as proficiências da
          classe.
        </p>
        <div className={styles.equipmentGrid}>
          <SelectField
            label="Arma simples"
            compact
            value={classChoices.simpleWeaponId}
            onChange={(event) =>
              setClassChoices((current) => ({
                ...current,
                simpleWeaponId: event.target.value,
              }))
            }
          >
            {simpleWeapons.map((weapon) => (
              <option value={weapon.id} key={weapon.id}>
                {weapon.name}
              </option>
            ))}
          </SelectField>
          {selectedClass?.proficiencies.includes("martial-weapons") && (
            <SelectField
              label="Arma marcial"
              compact
              value={classChoices.martialWeaponId}
              onChange={(event) =>
                setClassChoices((current) => ({
                  ...current,
                  martialWeaponId: event.target.value,
                }))
              }
            >
              {martialWeapons.map((weapon) => (
                <option value={weapon.id} key={weapon.id}>
                  {weapon.name}
                </option>
              ))}
            </SelectField>
          )}
          {classId !== "arcanist" && (
            <SelectField
              label="Armadura inicial"
              compact
              value={classChoices.armorId}
              onChange={(event) =>
                setClassChoices((current) => ({
                  ...current,
                  armorId: event.target.value,
                }))
              }
            >
              <option value="leather-armor">Armadura de couro</option>
              <option value="studded-leather">Couro batido</option>
              <option value="fur-armor">Gibão de peles</option>
              {selectedClass?.proficiencies.includes("heavy-armor") && (
                <option value="scale-mail">Brunea (armadura pesada)</option>
              )}
            </SelectField>
          )}
        </div>
        {selectedClass?.proficiencies.includes("shields") && (
          <p className={styles.note}>
            Escudo leve adicionado automaticamente por sua proficiência.
          </p>
        )}
        {classId === "arcanist" && (
          <p className={styles.note}>Arcanistas começam sem armadura.</p>
        )}
      </section>

      <section className={styles.startingSection}>
        <h3>Equipamento inicial da origem</h3>
        {originEntries.map((entry, index) => {
          const weaponOptions = getWeaponOptions(entry.item || "");
          const choice = originChoices[index] || {};

          return (
            <div className={styles.originEntry} key={originId + "-" + index}>
              <strong>
                {entry.item || entry.description || "Escolha de equipamento"}
              </strong>
              {entry.chooseOne && (
                <>
                  <SelectField
                    label="Escolha uma opção"
                    compact
                    value={choice.selection || entry.chooseOne[0]}
                    onChange={(event) =>
                      updateOriginChoice(index, {
                        selection: event.target.value,
                        weaponId: "",
                      })
                    }
                  >
                    {entry.chooseOne.map((option) => (
                      <option value={option} key={option}>
                        {option}
                      </option>
                    ))}
                  </SelectField>
                  {renderWeaponChoice(
                    choice.selection || entry.chooseOne[0],
                    index,
                  )}
                </>
              )}
              {entry.chooseItem && (
                <div className={styles.originChoiceGrid}>
                  <TextField
                    label="Nome do item"
                    compact
                    value={choice.item || ""}
                    onChange={(event) =>
                      updateOriginChoice(index, { item: event.target.value })
                    }
                    placeholder={entry.description || "Informe o item"}
                  />
                  <NumberField
                    label={<>Valor (T$; máximo {entry.maximumValue})</>}
                    compact
                    min="0"
                    max={entry.maximumValue}
                    value={choice.value ?? ""}
                    onChange={(event) =>
                      updateOriginChoice(index, { value: event.target.value })
                    }
                  />
                </div>
              )}
              {entry.chooseItems && (
                <div className={styles.originChoice}>
                  {(choice.items || [{ item: "", value: "" }]).map(
                    (item, itemIndex) => (
                      <div
                        className={styles.originChoiceGrid}
                        key={originId + "-" + index + "-" + itemIndex}
                      >
                        <TextField
                          label="Item escolhido"
                          compact
                          value={item.item}
                          onChange={(event) =>
                            updateOriginChoice(index, {
                              items: (
                                choice.items || [{ item: "", value: "" }]
                              ).map((current, currentIndex) =>
                                currentIndex === itemIndex
                                  ? { ...current, item: event.target.value }
                                  : current,
                              ),
                            })
                          }
                        />
                        <NumberField
                          label="Valor (T$)"
                          compact
                          min="0"
                          value={item.value}
                          onChange={(event) =>
                            updateOriginChoice(index, {
                              items: (
                                choice.items || [{ item: "", value: "" }]
                              ).map((current, currentIndex) =>
                                currentIndex === itemIndex
                                  ? { ...current, value: event.target.value }
                                  : current,
                              ),
                            })
                          }
                        />
                      </div>
                    ),
                  )}
                  <Button
                    onClick={() =>
                      updateOriginChoice(index, {
                        items: [
                          ...(choice.items || [{ item: "", value: "" }]),
                          { item: "", value: "" },
                        ],
                      })
                    }
                  >
                    Adicionar outro item
                  </Button>
                  <p className={styles.note}>
                    Valor total máximo: T$ {entry.maximumTotalValue}. A escolha
                    depende da aprovação do mestre.
                  </p>
                </div>
              )}
              {entry.chooseSkill && (
                <SelectField
                  label="Perícia beneficiada"
                  compact
                  value={choice.skillId || ""}
                  onChange={(event) =>
                    updateOriginChoice(index, { skillId: event.target.value })
                  }
                >
                  <option value="">Selecione uma perícia</option>
                  {Object.values(skills)
                    .filter((skill) =>
                      Array.isArray(entry.chooseSkill)
                        ? entry.chooseSkill.includes(skill.id)
                        : skill.attribute === entry.chooseSkill,
                    )
                    .map((skill) => (
                      <option value={skill.id} key={skill.id}>
                        {skill.name}
                      </option>
                    ))}
                </SelectField>
              )}
              {weaponOptions.length > 0 &&
                !entry.chooseOne &&
                renderWeaponChoice(entry.item, index)}
              {entry.chooseSkill && !choice.skillId && (
                <p className={styles.note}>
                  Selecione a perícia para concluir este item.
                </p>
              )}
              {entry.dice && (
                <div className={styles.originSalary}>
                  <p className={styles.note}>
                    Dinheiro concedido pela origem: role {entry.dice} e some ao
                    saldo inicial.
                  </p>
                  <Button
                    onClick={() => {
                      onOriginMoneyChange?.(rollNotation(entry.dice).total);
                    }}
                  >
                    Rolar {entry.dice}
                  </Button>
                  {originMoneyBonus > 0 && (
                    <strong>Último salário: T$ {originMoneyBonus}</strong>
                  )}
                </div>
              )}
              {entry.effect && <p className={styles.note}>{entry.effect}</p>}
              {entry.apparentValue !== undefined && (
                <p className={styles.note}>
                  Valor aparente: T$ {entry.apparentValue}; valor real: T${" "}
                  {entry.actualValue}.
                </p>
              )}
            </div>
          );
        })}
        <WarningList
          title="Escolhas de equipamento da origem precisam de ajustes"
          items={originResolution.errors}
        />
        <div>
          <HelpToggle>
            <p>
              Itens encontrados no catálogo usam seus dados e espaços de carga.
              Descrições sem peso definido permanecem no inventário sem receber
              um peso inventado.
            </p>
          </HelpToggle>
        </div>
      </section>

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
            <li key={item.type + ":" + item.id + ":" + index}>
              <span className={styles.itemDetails}>
                <strong>{getItemName(item)}</strong>
                {item.description && <small>{item.description}</small>}
                {item.value !== undefined && (
                  <small>Valor: T$ {item.value}</small>
                )}
                {item.apparentValue !== undefined && (
                  <small>
                    Valor aparente: T$ {item.apparentValue}; valor real: T${" "}
                    {item.actualValue}.
                  </small>
                )}
              </span>
              <label>
                <span className={styles.srOnly}>
                  Quantidade de {getItemName(item)}
                </span>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={item.quantity}
                  disabled={item.source === "starting-equipment"}
                  onChange={(event) => {
                    const quantity = Number(event.target.value);
                    updateEquipment({
                      items: equipment.items.map((entry, itemIndex) =>
                        itemIndex === index ? { ...entry, quantity } : entry,
                      ),
                    });
                  }}
                />
              </label>
              <Button
                variant="outline"
                onClick={() =>
                  updateEquipment({
                    items: equipment.items.filter(
                      (_, itemIndex) => itemIndex !== index,
                    ),
                  })
                }
              >
                Remover
              </Button>
            </li>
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
