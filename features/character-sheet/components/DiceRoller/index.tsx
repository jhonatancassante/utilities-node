import { Button } from "@/components/ui/button";
import { SheetHelper } from "@/features/character-sheet/components/SheetSection";
import { rollNotation } from "@/features/character-sheet/lib/rules/dice.ts";

type DiceRollerProps = {
  dice: string;
  onRoll?: (total: number) => void;
  lastResult: number;
};

function DiceRoller({ dice, onRoll, lastResult }: DiceRollerProps) {
  return (
    <>
      <SheetHelper>
        Dinheiro concedido pela origem: role {dice} e some ao saldo inicial.
      </SheetHelper>
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="outline"
          onClick={() => onRoll?.(rollNotation(dice).total)}
        >
          Rolar {dice}
        </Button>
        {lastResult > 0 && <strong>Último salário: T$ {lastResult}</strong>}
      </div>
    </>
  );
}

export default DiceRoller;
