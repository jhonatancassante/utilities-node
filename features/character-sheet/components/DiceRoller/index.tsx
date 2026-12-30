import { Button } from "@/components/ui/button";
import { rollNotation } from "@/features/character-sheet/lib/rules/dice.ts";

import { InventoryNote } from "@/features/character-sheet/components/InventorySection";
import styles from "./index.module.css";

type DiceRollerProps = {
  dice: string;
  onRoll?: (total: number) => void;
  lastResult: number;
};

function DiceRoller({ dice, onRoll, lastResult }: DiceRollerProps) {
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
