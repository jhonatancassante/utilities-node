import { useState } from "react";
import { armors } from "../../lib/rules-engine/data/armors.js";
import { ammunition } from "../../lib/rules-engine/data/ammunition.js";
import { equipmentItems } from "../../lib/rules-engine/data/items.js";
import { weapons } from "../../lib/rules-engine/data/weapons.js";
import styles from "./EquipmentInventory.module.css";

const inventoryOptions = [
  ...weapons.map((item) => ({ ...item, type: "weapon", categoryLabel: "Arma" })),
  ...equipmentItems.filter((item) => Number.isFinite(item.spaces)).map((item) => ({ ...item, type: "item", categoryLabel: "Item" })),
  ...ammunition.map((item) => ({ ...item, type: "ammunition", categoryLabel: "Munição" })),
].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

function EquipmentInventory({ value = {}, onChange, summary, movement }) {
  const [newItem, setNewItem] = useState("");
  const equipment = {
    armorId: value.armorId || "",
    shieldId: value.shieldId || "",
    items: Array.isArray(value.items) ? value.items : [],
  };
  function updateEquipment(changes) { onChange({ ...equipment, ...changes }); }
  function addItem() {
    if (!newItem) return;
    const [type, id] = newItem.split(":");
    const existing = equipment.items.find((item) => item.type === type && item.id === id);
    const items = existing
      ? equipment.items.map((item) => item === existing ? { ...item, quantity: item.quantity + 1 } : item)
      : [...equipment.items, { type, id, quantity: 1 }];
    updateEquipment({ items });
    setNewItem("");
  }
  function getItemName(entry) {
    return inventoryOptions.find((item) => item.type === entry.type && item.id === entry.id)?.name || entry.id;
  }
  return (
    <div className={styles.inventory}>
      <div className={styles.equipmentGrid}>
        <label>
          <span>Armadura vestida</span>
          <select value={equipment.armorId} onChange={(event) => updateEquipment({ armorId: event.target.value })}>
            <option value="">Nenhuma</option>
            {armors.filter((armor) => armor.category !== "shield").map((armor) => (
              <option value={armor.id} key={armor.id}>{armor.name} — Defesa +{armor.defenseBonus}, penalidade {armor.armorPenalty}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Escudo equipado</span>
          <select value={equipment.shieldId} onChange={(event) => updateEquipment({ shieldId: event.target.value })}>
            <option value="">Nenhum</option>
            {armors.filter((armor) => armor.category === "shield").map((shield) => (
              <option value={shield.id} key={shield.id}>{shield.name} — Defesa +{shield.defenseBonus}, penalidade {shield.armorPenalty}</option>
            ))}
          </select>
        </label>
      </div>
      <div className={styles.addItem}>
        <label>
          <span>Adicionar item ao inventário</span>
          <select value={newItem} onChange={(event) => setNewItem(event.target.value)}>
            <option value="">Selecione uma arma, item ou munição</option>
            {inventoryOptions.map((item) => (
              <option value={item.type + ":" + item.id} key={item.type + ":" + item.id}>{item.name} — {item.spaces} espaço(s) ({item.categoryLabel})</option>
            ))}
          </select>
        </label>
        <button type="button" onClick={addItem} disabled={!newItem}>Adicionar</button>
      </div>
      {equipment.items.length ? (
        <ul className={styles.itemList}>
          {equipment.items.map((item, index) => (
            <li key={item.type + ":" + item.id}>
              <span>{getItemName(item)}</span>
              <label>
                <span className={styles.srOnly}>Quantidade de {getItemName(item)}</span>
                <input type="number" min="1" step="1" value={item.quantity} onChange={(event) => {
                  const quantity = Number(event.target.value);
                  updateEquipment({ items: equipment.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, quantity } : entry) });
                }} />
              </label>
              <button type="button" onClick={() => updateEquipment({ items: equipment.items.filter((_, itemIndex) => itemIndex !== index) })}>Remover</button>
            </li>
          ))}
        </ul>
      ) : <p className={styles.note}>Nenhum item adicional no inventário.</p>}
      {summary && (
        <div className={summary.cannotCarry ? styles.warning : styles.summary}>
          <strong>Carga: {summary.carriedSpaces}/{summary.carryingCapacity} espaços</strong>
          <span>Capacidade máxima: {summary.maximumCapacity} espaços · Penalidade de armadura: {summary.armorPenalty}</span>
          <span>Defesa dos equipamentos: +{summary.armorDefense + summary.shieldDefense} · Deslocamento terrestre final: {movement?.land ?? "—"} m</span>
          {summary.overloaded && <span>Sobrecarregado: −5 nas perícias afetadas e −3 m de deslocamento.</span>}
          {summary.cannotCarry && <span>Carga acima do dobro da capacidade. Remova itens para validar a ficha.</span>}
        </div>
      )}
    </div>
  );
}
export default EquipmentInventory;
