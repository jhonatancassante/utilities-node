import Button from "@/components/Button";
import { rollNotation } from "@/features/character-sheet/lib/rules/dice.js";
import {} from "@/features/character-sheet/lib/rules/inventory-catalog.js";
import {} from "@/features/character-sheet/lib/rules/starting-items.js";

import { InventoryNote } from "@/features/character-sheet/components/InventorySection";
import styles from "./index.module.css";

function DiceRoller({ dice, onRoll, lastResult }) {
  return (
    <div className={styles.originSalary}>
      <InventoryNote>
        Dinheiro concedido pela origem: role {dice} e some ao saldo inicial.
      </InventoryNote>
      <Button
        onClick={() => {
          onRoll?.(rollNotation(dice).total);
        }}
      >
        Rolar {dice}
      </Button>
      {lastResult > 0 && <strong>Último salário: T$ {lastResult}</strong>}
    </div>
  );
}

export default DiceRoller;
