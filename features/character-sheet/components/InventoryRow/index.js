import Button from "@/components/Button";

import styles from "./index.module.css";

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
      <Button
        variant="delete"
        icon="fa-trash-alt"
        iconOnlyOnMobile
        aria-label={`Remover ${name}`}
        onClick={onRemove}
      >
        Remover
      </Button>
    </li>
  );
}

export default InventoryRow;
