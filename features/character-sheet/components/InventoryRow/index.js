import Button from "@/components/Button";
import {} from "@/features/character-sheet/lib/rules/inventory-catalog.js";
import {} from "@/features/character-sheet/lib/rules/starting-items.js";

import styles from "@/features/character-sheet/components/EquipmentInventory/EquipmentInventory.module.css";

function InventoryRow({ item, index, name, onQuantityChange, onRemove }) {
  return (
    <li key={item.type + ":" + item.id + ":" + index}>
      <span className={styles.itemDetails}>
        <strong>{name}</strong>
        {item.description && <small>{item.description}</small>}
        {item.value !== undefined && <small>Valor: T$ {item.value}</small>}
        {item.apparentValue !== undefined && (
          <small>
            Valor aparente: T$ {item.apparentValue}; valor real: T${" "}
            {item.actualValue}.
          </small>
        )}
      </span>
      <label>
        <span className={styles.srOnly}>Quantidade de {name}</span>
        <input
          type="number"
          min="1"
          step="1"
          value={item.quantity}
          disabled={item.source === "starting-equipment"}
          onChange={(event) => {
            const quantity = Number(event.target.value);
            onQuantityChange(quantity);
          }}
        />
      </label>
      <Button variant="outline" onClick={onRemove}>
        Remover
      </Button>
    </li>
  );
}

export default InventoryRow;
