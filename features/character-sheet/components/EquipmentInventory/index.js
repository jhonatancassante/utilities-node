import { useEffect, useMemo, useState } from "react";

import { ammunition } from "@/features/character-sheet/lib/rules/data/ammunition.js";
import { armors } from "@/features/character-sheet/lib/rules/data/armors.js";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.js";
import { equipmentItems } from "@/features/character-sheet/lib/rules/data/items.js";
import { originStartingEquipment } from "@/features/character-sheet/lib/rules/data/origin-equipment.js";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.js";
import { weapons } from "@/features/character-sheet/lib/rules/data/weapons.js";
import { resolveOriginStartingEquipment } from "@/features/character-sheet/lib/rules/origin-equipment.js";

import styles from "./EquipmentInventory.module.css";

const inventoryOptions = [
  ...weapons.map((item) => ({
    ...item,
    type: "weapon",
    categoryLabel: "Arma",
  })),
  ...equipmentItems
    .filter((item) => Number.isFinite(item.spaces))
    .map((item) => ({ ...item, type: "item", categoryLabel: "Item" })),
  ...ammunition.map((item) => ({
    ...item,
    type: "ammunition",
    categoryLabel: "Munição",
  })),
].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

const startingCommonItems = ["backpack", "bedroll", "traveler-clothes"];
const emptyOriginChoices = Object.freeze({});

function getWeaponOptions(label) {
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

function findCatalogItem(label) {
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

function createInventoryEntry({
  label,
  quantity = 1,
  originId,
  entryIndex,
  weaponId,
  metadata = {},
}) {
  const weaponOptions = getWeaponOptions(label);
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

function getOriginStartingItems(originId, choices) {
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
          label: selection,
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
        Number(value) > entry.maximumValue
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
        totalValue > entry.maximumTotalValue
      ) {
        return [];
      }
      return selectedItems.map((selected, selectedIndex) =>
        createInventoryEntry({
          label: selected.item.trim(),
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
                  ?.name || weaponOptions[0].name) +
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
      <label className={styles.originChoice}>
        <span>Escolha a arma</span>
        <select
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
        </select>
      </label>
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
          <label>
            <span>Arma simples</span>
            <select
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
            </select>
          </label>
          {selectedClass?.proficiencies.includes("martial-weapons") && (
            <label>
              <span>Arma marcial</span>
              <select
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
              </select>
            </label>
          )}
          {classId !== "arcanist" && (
            <label>
              <span>Armadura inicial</span>
              <select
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
              </select>
            </label>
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
                  <label className={styles.originChoice}>
                    <span>Escolha uma opção</span>
                    <select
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
                    </select>
                  </label>
                  {renderWeaponChoice(
                    choice.selection || entry.chooseOne[0],
                    index,
                  )}
                </>
              )}
              {entry.chooseItem && (
                <div className={styles.originChoiceGrid}>
                  <label className={styles.originChoice}>
                    <span>Nome do item</span>
                    <input
                      value={choice.item || ""}
                      onChange={(event) =>
                        updateOriginChoice(index, { item: event.target.value })
                      }
                      placeholder={entry.description || "Informe o item"}
                    />
                  </label>
                  <label className={styles.originChoice}>
                    <span>Valor (T$; máximo {entry.maximumValue})</span>
                    <input
                      type="number"
                      min="0"
                      max={entry.maximumValue}
                      value={choice.value ?? ""}
                      onChange={(event) =>
                        updateOriginChoice(index, { value: event.target.value })
                      }
                    />
                  </label>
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
                        <label className={styles.originChoice}>
                          <span>Item escolhido</span>
                          <input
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
                        </label>
                        <label className={styles.originChoice}>
                          <span>Valor (T$)</span>
                          <input
                            type="number"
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
                        </label>
                      </div>
                    ),
                  )}
                  <button
                    type="button"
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
                  </button>
                  <p className={styles.note}>
                    Valor total máximo: T$ {entry.maximumTotalValue}. A escolha
                    depende da aprovação do mestre.
                  </p>
                </div>
              )}
              {entry.chooseSkill && (
                <label className={styles.originChoice}>
                  <span>Perícia beneficiada</span>
                  <select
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
                  </select>
                </label>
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
                  <button
                    type="button"
                    onClick={() => {
                      const [, count, sides] = entry.dice.match(/(\d+)d(\d+)/);
                      const total = Array.from(
                        { length: Number(count) },
                        () => Math.floor(Math.random() * Number(sides)) + 1,
                      ).reduce((sum, die) => sum + die, 0);
                      onOriginMoneyChange?.(total);
                    }}
                  >
                    Rolar {entry.dice}
                  </button>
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
        {!originResolution.valid && (
          <ul className={styles.originErrors}>
            {originResolution.errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        )}
        <p className={styles.note}>
          Itens encontrados no catálogo usam seus dados e espaços de carga.
          Descrições sem peso definido permanecem no inventário sem receber um
          peso inventado.
        </p>
      </section>

      <div className={styles.equipmentGrid}>
        <label>
          <span>Armadura vestida</span>
          <select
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
          </select>
        </label>
        <label>
          <span>Escudo equipado</span>
          <select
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
          </select>
        </label>
      </div>
      <div className={styles.addItem}>
        <label>
          <span>Adicionar item do catálogo</span>
          <select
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
          </select>
        </label>
        <button type="button" onClick={addItem} disabled={!newItem}>
          Adicionar
        </button>
      </div>
      <div className={styles.customItem}>
        <label>
          <span>Item inicial ou personalizado</span>
          <input
            value={customName}
            onChange={(event) => setCustomName(event.target.value)}
            placeholder="Ex.: ferramenta agrícola, uniforme militar..."
          />
        </label>
        <label>
          <span>Espaços de carga (opcional)</span>
          <input
            type="number"
            min="0"
            step="0.5"
            value={customSpaces}
            onChange={(event) => setCustomSpaces(event.target.value)}
            placeholder="Não definido"
          />
        </label>
        <button
          type="button"
          onClick={addCustomItem}
          disabled={!customName.trim()}
        >
          Adicionar item
        </button>
        <p className={styles.note}>
          Use para registrar itens que não existam no catálogo. Se o livro não
          definir espaços, deixe o campo em branco.
        </p>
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
              <button
                type="button"
                onClick={() =>
                  updateEquipment({
                    items: equipment.items.filter(
                      (_, itemIndex) => itemIndex !== index,
                    ),
                  })
                }
              >
                Remover
              </button>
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
